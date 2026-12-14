package com.studentmanagement.controller;

import com.studentmanagement.dto.PageResponse;
import com.studentmanagement.dto.StudentRequest;
import com.studentmanagement.dto.StudentResponse;
import com.studentmanagement.dto.StudentStats;
import com.studentmanagement.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/students")
@Tag(name = "Students", description = "CRUD, search, pagination and statistics for students")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    @Operation(summary = "List students with search, department filter, sorting and pagination")
    @GetMapping
    public PageResponse<StudentResponse> list(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "department", defaultValue = "") String department,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "sortBy", defaultValue = "id") String sortBy,
            @RequestParam(name = "direction", defaultValue = "desc") String direction) {
        return service.search(q, department, page, size, sortBy, direction);
    }

    @Operation(summary = "Dashboard statistics (total, average CGPA, students per department)")
    @GetMapping("/stats")
    public StudentStats stats() {
        return service.stats();
    }

    @Operation(summary = "Get one student by id")
    @GetMapping("/{id}")
    public StudentResponse get(@PathVariable("id") Long id) {
        return service.getById(id);
    }

    @Operation(summary = "Create a student")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudentResponse create(@Valid @RequestBody StudentRequest request) {
        return service.create(request);
    }

    @Operation(summary = "Update a student")
    @PutMapping("/{id}")
    public StudentResponse update(@PathVariable("id") Long id, @Valid @RequestBody StudentRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Delete a student")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") Long id) {
        service.delete(id);
    }
}
