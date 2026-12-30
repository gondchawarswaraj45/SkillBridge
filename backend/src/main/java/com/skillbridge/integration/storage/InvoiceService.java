package com.skillbridge.integration.storage;

import com.skillbridge.entity.Project;
import com.skillbridge.entity.ProjectTransaction;
import com.skillbridge.entity.UserRole;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.integration.storage.StorageDtos.InvoiceDto;
import com.skillbridge.repository.ProjectTransactionRepository;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private static final BigDecimal PLATFORM_FEE_RATE = new BigDecimal("0.10");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm 'UTC'")
            .withZone(ZoneOffset.UTC);

    private final ProjectTransactionRepository transactionRepo;

    @Transactional(readOnly = true)
    public List<InvoiceDto> listProjectInvoices(Long projectId) {
        return transactionRepo.findByProjectIdOrderByCreatedAtDesc(projectId).stream()
                .map(this::toInvoiceDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public InvoiceDto getInvoice(Long transactionId, CustomUserPrincipal principal) {
        ProjectTransaction txn = findAndAuthorize(transactionId, principal);
        return toInvoiceDto(txn);
    }

    @Transactional(readOnly = true)
    public String renderPrintableHtml(Long transactionId, CustomUserPrincipal principal) {
        InvoiceDto inv = toInvoiceDto(findAndAuthorize(transactionId, principal));
        String issued = DATE_FMT.format(inv.issuedAt());
        String escNum = HtmlUtils.htmlEscape(inv.invoiceNumber());
        String escProj = HtmlUtils.htmlEscape(inv.projectTitle());
        String escMs = HtmlUtils.htmlEscape(inv.milestoneTitle() != null ? inv.milestoneTitle() : "Project Payment");
        String escRef = HtmlUtils.htmlEscape(inv.referenceCode());
        String escType = HtmlUtils.htmlEscape(inv.txnType());
        String escStatus = HtmlUtils.htmlEscape(inv.status());
        String escPayer = HtmlUtils.htmlEscape(inv.payerName() + " (" + inv.payerEmail() + ")");
        String escPayee = HtmlUtils.htmlEscape(inv.payeeName() + " (" + inv.payeeEmail() + ")");
        String escCurr = HtmlUtils.htmlEscape(inv.currency());

        return """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <title>Invoice %s — SkillBridge</title>
                  <style>
                    body { font-family: Arial, sans-serif; color: #0f172a; margin: 32px; background: #fff; }
                    .card { max-width: 760px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 10px; padding: 32px; }
                    .row { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
                    h1 { margin: 0; color: #1e40af; font-size: 24px; }
                    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: bold; background: #dcfce7; color: #166534; }
                    table { width: 100%%; border-collapse: collapse; margin-top: 24px; }
                    th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; text-align: left; }
                    td.num, th.num { text-align: right; }
                    .total td { font-weight: bold; font-size: 16px; border-top: 2px solid #0f172a; }
                    .muted { color: #64748b; font-size: 12px; }
                    @media print { body { margin: 0; } .card { border: none; padding: 0; } }
                  </style>
                </head>
                <body>
                  <div class="card">
                    <div class="row">
                      <div>
                        <h1>SkillBridge Escrow Invoice</h1>
                        <p class="muted">Invoice #: <strong>%s</strong> &bull; Ref: %s</p>
                      </div>
                      <span class="badge">%s</span>
                    </div>
                    <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
                    <div class="row">
                      <div><strong>Billed By / Payer:</strong><br/>%s</div>
                      <div><strong>Payee:</strong><br/>%s</div>
                    </div>
                    <p style="margin-top:16px;"><strong>Project:</strong> %s<br/><strong>Milestone:</strong> %s<br/><strong>Transaction Type:</strong> %s<br/><strong>Issued:</strong> %s</p>
                    <table>
                      <thead>
                        <tr><th>Description</th><th class="num">Amount (%s)</th></tr>
                      </thead>
                      <tbody>
                        <tr><td>%s — %s</td><td class="num">%s</td></tr>
                        <tr><td>SkillBridge Platform Fee (10%% on milestone releases)</td><td class="num">-%s</td></tr>
                        <tr class="total"><td>Net Amount</td><td class="num">%s %s</td></tr>
                      </tbody>
                    </table>
                    <p class="muted" style="margin-top:24px;">Generated electronically by SkillBridge. Use browser Print &rarr; Save as PDF for an archival copy.</p>
                  </div>
                </body>
                </html>
                """.formatted(
                escNum, escNum, escRef, escStatus,
                escPayer, escPayee,
                escProj, escMs, escType, issued,
                escCurr,
                escProj, escMs, inv.grossAmount(),
                inv.platformFee(),
                escCurr, inv.netAmount()
        );
    }

    private ProjectTransaction findAndAuthorize(Long transactionId, CustomUserPrincipal principal) {
        ProjectTransaction txn = transactionRepo.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));

        if (principal.getRole() == UserRole.ADMIN) {
            return txn;
        }
        Long uid = principal.getId();
        Project p = txn.getProject();
        boolean allowed = (txn.getPayer() != null && txn.getPayer().getId().equals(uid))
                || (txn.getPayee() != null && txn.getPayee().getId().equals(uid))
                || (p.getClient() != null && p.getClient().getId().equals(uid))
                || (p.getFreelancer() != null && p.getFreelancer().getId().equals(uid));
        if (!allowed) {
            throw new ForbiddenException("Access denied for invoice transaction " + transactionId);
        }
        return txn;
    }

    private InvoiceDto toInvoiceDto(ProjectTransaction t) {
        Project p = t.getProject();
        BigDecimal gross = t.getAmount().setScale(2, RoundingMode.HALF_UP);
        boolean chargeFee = "MILESTONE_RELEASE".equalsIgnoreCase(t.getTxnType())
                || "ESCROW_RELEASE".equalsIgnoreCase(t.getTxnType());
        BigDecimal fee = chargeFee
                ? gross.multiply(PLATFORM_FEE_RATE).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal net = gross.subtract(fee).setScale(2, RoundingMode.HALF_UP);
        int year = t.getCreatedAt().atZone(ZoneOffset.UTC).getYear();
        String invoiceNumber = String.format("INV-SB-%d-%05d", year, t.getId());

        return new InvoiceDto(
                invoiceNumber,
                t.getId(),
                p.getId(),
                p.getTitle(),
                t.getMilestone() != null ? t.getMilestone().getTitle() : null,
                t.getTxnType(),
                t.getStatus(),
                t.getReferenceCode(),
                t.getPayer() != null ? t.getPayer().getFullName() : "Client",
                t.getPayer() != null ? t.getPayer().getEmail() : "n/a",
                t.getPayee() != null ? t.getPayee().getFullName() : "SkillBridge Escrow",
                t.getPayee() != null ? t.getPayee().getEmail() : "escrow@skillbridge.dev",
                gross,
                fee,
                net,
                p.getCurrency() != null ? p.getCurrency() : "INR",
                t.getCreatedAt(),
                "/api/v1/invoices/transactions/" + t.getId() + "/html",
                "/api/v1/invoices/transactions/" + t.getId() + "/download"
        );
    }
}
