package com.studentmanagement.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Payload for creating or updating a student. Validated with Bean Validation.
 */
public record StudentRequest(

        @NotBlank(message = "Roll number is required")
        @Size(max = 20, message = "Roll number must be at most 20 characters")
        @Pattern(regexp = "^[A-Za-z0-9-]*$", message = "Roll number may contain only letters, digits and hyphens")
        String rollNumber,

        @NotBlank(message = "First name is required")
        @Size(max = 50, message = "First name must be at most 50 characters")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 50, message = "Last name must be at most 50 characters")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be a valid address")
        @Size(max = 100, message = "Email must be at most 100 characters")
        String email,

        @Pattern(regexp = "^[0-9+\\-\\s]{7,15}$", message = "Phone must be 7-15 characters (digits, +, - or spaces)")
        String phone,

        @NotBlank(message = "Department is required")
        @Size(max = 80, message = "Department must be at most 80 characters")
        String department,

        @NotNull(message = "Year of study is required")
        @Min(value = 1, message = "Year of study must be between 1 and 6")
        @Max(value = 6, message = "Year of study must be between 1 and 6")
        Integer yearOfStudy,

        @NotNull(message = "CGPA is required")
        @DecimalMin(value = "0.0", message = "CGPA must be between 0 and 10")
        @DecimalMax(value = "10.0", message = "CGPA must be between 0 and 10")
        Double cgpa,

        @NotNull(message = "Date of birth is required")
        @Past(message = "Date of birth must be in the past")
        LocalDate dateOfBirth
) {
}
