package com.pgmanagement.controller;

import com.pgmanagement.dto.RoommateMatchDTO;
import com.pgmanagement.dto.RoommatePreferenceDTO;
import com.pgmanagement.entity.RoommatePreference;
import com.pgmanagement.service.RoommateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/roommate")
public class RoommateController {

    private final RoommateService roommateService;

    @Autowired
    public RoommateController(RoommateService roommateService) {
        this.roommateService = roommateService;
    }

    @PostMapping("/preferences")
    public ResponseEntity<?> savePreferences(@RequestBody RoommatePreferenceDTO preferenceDTO) {
        try {
            // Validate input
            if (preferenceDTO == null) {
                return ResponseEntity.badRequest().body(new ErrorResponse("Request body cannot be empty"));
            }
            
            // Validate required fields
            if (Stream.of(preferenceDTO.getGuestId(), 
                         preferenceDTO.getPropertyId(), 
                         preferenceDTO.getRoomId())
                    .anyMatch(id -> id == null || id <= 0)) {
                return ResponseEntity.badRequest().body(new ErrorResponse("All IDs must be positive numbers"));
            }

            RoommatePreference savedPreference = roommateService.savePreferences(preferenceDTO);
            return ResponseEntity.ok(
                new SuccessResponse<>("Preferences saved successfully", savedPreference.getId())
            );
            
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                   .body(new ErrorResponse("Failed to save preferences: " + e.getMessage()));
        }
    }

    @GetMapping("/matches")
    public ResponseEntity<?> getMatches(
            @RequestParam(name = "guestId") Long guestId,
            @RequestParam(name = "propertyId") Long propertyId,
            @RequestParam(name = "roomId") Long roomId) {
        
        try {
            // Validate parameters
            if (guestId == null || propertyId == null || roomId == null) {
                String missingParams = Stream.of(
                        guestId == null ? "guestId" : "",
                        propertyId == null ? "propertyId" : "",
                        roomId == null ? "roomId" : "")
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.joining(", "));
                
                return ResponseEntity.badRequest()
                       .body(new ErrorResponse("Missing required parameters: " + missingParams));
            }

            // Validate parameter values
            if (guestId <= 0 || propertyId <= 0 || roomId <= 0) {
                return ResponseEntity.badRequest()
                       .body(new ErrorResponse("All IDs must be positive numbers"));
            }

            List<RoommateMatchDTO> matches = roommateService.getMatchesForGuest(guestId, propertyId, roomId);
            
            return ResponseEntity.ok(
                new SuccessResponse<>(
                    matches.isEmpty() ? "No matches found" : "Matches retrieved successfully",
                    matches
                )
            );
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                   .body(new ErrorResponse("Failed to retrieve matches: " + e.getMessage()));
        }
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponse> handleMissingParams(MissingServletRequestParameterException ex) {
        return ResponseEntity.badRequest()
               .body(new ErrorResponse("Required parameter is missing: " + ex.getParameterName()));
    }

    // Response wrapper classes
    public static class SuccessResponse<T> {
        private final boolean success = true;
        private final String message;
        private final T data;

        public SuccessResponse(String message, T data) {
            this.message = message;
            this.data = data;
        }

        public boolean isSuccess() { return success; }
        public String getMessage() { return message; }
        public T getData() { return data; }
    }

    public static class ErrorResponse {
        private final boolean success = false;
        private final String error;

        public ErrorResponse(String error) {
            this.error = error;
        }

        public boolean isSuccess() { return success; }
        public String getError() { return error; }
    }
}