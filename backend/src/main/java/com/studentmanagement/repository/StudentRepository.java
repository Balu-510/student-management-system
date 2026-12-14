package com.studentmanagement.repository;

import com.studentmanagement.model.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmail(String email);

    boolean existsByRollNumber(String rollNumber);

    boolean existsByEmailAndIdNot(String email, Long id);

    boolean existsByRollNumberAndIdNot(String rollNumber, Long id);

    /**
     * Case-insensitive search over name, email and roll number, optionally filtered by department.
     * An empty string means "no filter" (avoids null-parameter typing problems on PostgreSQL).
     */
    @Query("""
            select s from Student s
            where (:department = '' or s.department = :department)
              and (:q = ''
                   or lower(s.firstName) like lower(concat('%', :q, '%'))
                   or lower(s.lastName) like lower(concat('%', :q, '%'))
                   or lower(s.email) like lower(concat('%', :q, '%'))
                   or lower(s.rollNumber) like lower(concat('%', :q, '%')))
            """)
    Page<Student> search(@Param("q") String q,
                         @Param("department") String department,
                         Pageable pageable);

    @Query("select s.department, count(s) from Student s group by s.department order by s.department")
    List<Object[]> countByDepartment();

    @Query("select avg(s.cgpa) from Student s")
    Double averageCgpa();
}
