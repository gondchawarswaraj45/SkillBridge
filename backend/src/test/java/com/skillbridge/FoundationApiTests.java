package com.skillbridge;

import com.skillbridge.config.OpenApiConfig;
import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.GlobalExceptionHandler;
import com.skillbridge.exception.ResourceNotFoundException;
import io.swagger.v3.oas.models.OpenAPI;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class FoundationApiTests {

    @Test
    void apiResponseSuccessAndErrorShapesWork() {
        ApiResponse<String> ok = ApiResponse.success("payload", "Done");
        assertTrue(ok.isSuccess());
        assertEquals("payload", ok.getData());
        assertEquals("Done", ok.getMessage());
        assertNotNull(ok.getTimestamp());

        ApiResponse<Void> err = ApiResponse.error("Oops");
        assertFalse(err.isSuccess());
        assertEquals("Oops", err.getMessage());
        assertNull(err.getData());
    }

    @Test
    void pageResponseMapsSpringDataPage() {
        var page = new PageImpl<>(List.of("a", "b"), PageRequest.of(0, 2), 5);
        PageResponse<String> mapped = PageResponse.from(page, String::toUpperCase);
        assertEquals(List.of("A", "B"), mapped.getItems());
        assertEquals(5, mapped.getTotalElements());
        assertEquals(3, mapped.getTotalPages());
        assertFalse(mapped.isLast());
    }

    @Test
    void globalExceptionHandlerReturnsStructuredStatusCodes() {
        GlobalExceptionHandler handler = new GlobalExceptionHandler();

        var notFound = handler.handleAppException(new ResourceNotFoundException("Project 99 missing"));
        assertEquals(HttpStatus.NOT_FOUND, notFound.getStatusCode());
        assertFalse(notFound.getBody().isSuccess());

        var conflict = handler.handleAppException(new ConflictException("Duplicate bid"));
        assertEquals(HttpStatus.CONFLICT, conflict.getStatusCode());
        assertEquals("Duplicate bid", conflict.getBody().getMessage());
    }

    @Test
    void openApiConfigRegistersJwtBearerScheme() {
        OpenAPI api = new OpenApiConfig().skillBridgeOpenApi();
        assertEquals("SkillBridge REST API", api.getInfo().getTitle());
        assertTrue(api.getComponents().getSecuritySchemes().containsKey("bearerAuth"));
    }
}
