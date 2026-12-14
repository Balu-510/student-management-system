package com.studentmanagement.service;

import com.studentmanagement.dto.PageResponse;
import com.studentmanagement.dto.StudentRequest;
import com.studentmanagement.dto.StudentResponse;
import com.studentmanagement.dto.StudentStats;
import com.studentmanagement.exception.DuplicateResourceException;
import com.studentmanagement.exception.ResourceNotFoundException;
import com.studentmanagement.model.Student;
import com.studentmanagement.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Business logic for students: validation of uniqueness, normalisation, paging and statistics.
 */
@Service
public class StudentService {

    private static final Set<String> SORTABLE_FIELDS = Set.of(
            "id", "rollNumber", "firstName", "lastName", "department", "yearOfStudy", "cgpa", "createdAt");
    private static final int MAX_PAGE_SIZE = 100;

    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public PageResponse<StudentResponse> search(String q, String department,
                                                int page, int size,
                                                String sortBy, String direction) {
        String sortField = SORTABLE_FIELDS.contains(sortBy) ? sortBy : "id";
        Sort.Direction dir = "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE),
                Sort.by(dir, sortField));

        Page<Student> result = repository.search(
                q == null ? "" : q.trim(),
                department == null ? "" : department.trim(),
                pageable);
        return PageResponse.from(result, StudentResponse::from);
    }

    @Transactional(readOnly = true)
    public StudentResponse getById(Long id) {
        return StudentResponse.from(findOrThrow(id));
    }

    @Transactional
    public StudentResponse create(StudentRequest request) {
        String rollNumber = normalizeRollNumber(request.rollNumber());
        String email = normalizeEmail(request.email());

        Map<String, String> conflicts = new LinkedHashMap<>();
        if (repository.existsByRollNumber(rollNumber)) {
            conflicts.put("rollNumber", "A student with this roll number already exists");
        }
        if (repository.existsByEmail(email)) {
            conflicts.put("email", "A student with this email already exists");
        }
        if (!conflicts.isEmpty()) {
            throw new DuplicateResourceException("Student already exists", conflicts);
        }

        Student student = new Student();
        apply(student, request, rollNumber, email);
        return StudentResponse.from(repository.save(student));
    }

    @Transactional
    public StudentResponse update(Long id, StudentRequest request) {
        Student student = findOrThrow(id);
        String rollNumber = normalizeRollNumber(request.rollNumber());
        String email = normalizeEmail(request.email());

        Map<String, String> conflicts = new LinkedHashMap<>();
        if (repository.existsByRollNumberAndIdNot(rollNumber, id)) {
            conflicts.put("rollNumber", "Another student already uses this roll number");
        }
        if (repository.existsByEmailAndIdNot(email, id)) {
            conflicts.put("email", "Another student already uses this email");
        }
        if (!conflicts.isEmpty()) {
            throw new DuplicateResourceException("Student already exists", conflicts);
        }

        apply(student, request, rollNumber, email);
        return StudentResponse.from(repository.save(student));
    }

    @Transactional
    public void delete(Long id) {
        Student student = findOrThrow(id);
        repository.delete(student);
    }

    @Transactional(readOnly = true)
    public StudentStats stats() {
        Map<String, Long> byDepartment = new LinkedHashMap<>();
        List<Object[]> rows = repository.countByDepartment();
        for (Object[] row : rows) {
            byDepartment.put((String) row[0], ((Number) row[1]).longValue());
        }
        Double average = repository.averageCgpa();
        double roundedAverage = average == null ? 0.0 : Math.round(average * 100.0) / 100.0;
        return new StudentStats(repository.count(), roundedAverage, byDepartment);
    }

    private Student findOrThrow(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student with id " + id + " was not found"));
    }

    private void apply(Student student, StudentRequest request, String rollNumber, String email) {
        student.setRollNumber(rollNumber);
        student.setFirstName(request.firstName().trim());
        student.setLastName(request.lastName().trim());
        student.setEmail(email);
        student.setPhone(request.phone() == null || request.phone().isBlank() ? null : request.phone().trim());
        student.setDepartment(request.department().trim());
        student.setYearOfStudy(request.yearOfStudy());
        student.setCgpa(request.cgpa());
        student.setDateOfBirth(request.dateOfBirth());
    }

    private String normalizeRollNumber(String value) {
        return value.trim().toUpperCase(Locale.ROOT);
    }

    private String normalizeEmail(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }
}
