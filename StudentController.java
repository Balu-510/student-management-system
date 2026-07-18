package com.studentmanagement.controller;

import com.studentmanagement.model.Student;
import com.studentmanagement.repository.StudentRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST API controller.
 * Exposes CRUD operations over HTTP so the web UI (or Postman, or any
 * client) can talk to the server using JSON.
 *
 * Base path: /api/students
 */
@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*") // allows the frontend to call this API from any origin
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    // ---- CREATE ----
    // POST /api/students
    @PostMapping
    public ResponseEntity<Student> addStudent(@Valid @RequestBody Student student) {
        Student saved = studentRepository.save(student);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    // ---- READ ALL ----
    // GET /api/students
    @GetMapping
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    // ---- READ ONE ----
    // GET /api/students/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        return studentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ---- SEARCH BY NAME ----
    // GET /api/students/search?name=Rahul
    @GetMapping("/search")
    public List<Student> searchByName(@RequestParam String name) {
        return studentRepository.findByNameContainingIgnoreCase(name);
    }

    // ---- UPDATE ----
    // PUT /api/students/{id}
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id, @Valid @RequestBody Student updated) {
        return studentRepository.findById(id)
                .map(existing -> {
                    existing.setName(updated.getName());
                    existing.setAge(updated.getAge());
                    existing.setBranch(updated.getBranch());
                    existing.setMarks(updated.getMarks());
                    Student saved = studentRepository.save(existing);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ---- DELETE ----
    // DELETE /api/students/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        if (!studentRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        studentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
