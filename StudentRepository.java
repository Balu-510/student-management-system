package com.studentmanagement.repository;

import com.studentmanagement.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Spring Data JPA repository.
 * By simply extending JpaRepository, we get save(), findAll(), findById(),
 * deleteById() etc. for free - no SQL needed for basic CRUD.
 */
public interface StudentRepository extends JpaRepository<Student, Long> {

    // Spring Data JPA auto-generates the query from the method name
    List<Student> findByNameContainingIgnoreCase(String name);
}
