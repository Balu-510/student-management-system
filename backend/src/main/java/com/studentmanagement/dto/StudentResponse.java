package com.studentmanagement.dto;

import com.studentmanagement.model.Student;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StudentResponse(
        Long id,
        String rollNumber,
        String firstName,
        String lastName,
        String email,
        String phone,
        String department,
        Integer yearOfStudy,
        Double cgpa,
        LocalDate dateOfBirth,
        LocalDateTime createdAt
) {
    public static StudentResponse from(Student s) {
        return new StudentResponse(
                s.getId(),
                s.getRollNumber(),
                s.getFirstName(),
                s.getLastName(),
                s.getEmail(),
                s.getPhone(),
                s.getDepartment(),
                s.getYearOfStudy(),
                s.getCgpa(),
                s.getDateOfBirth(),
                s.getCreatedAt());
    }
}
