package com.studentmanagement.config;

import com.studentmanagement.model.Student;
import com.studentmanagement.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Inserts a handful of demo students on startup (only when the table is empty),
 * so a freshly deployed app is not an empty screen. Disable with SEED_DEMO_DATA=false.
 */
@Component
@ConditionalOnProperty(name = "app.seed-demo-data", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final StudentRepository repository;

    public DataSeeder(StudentRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;
        }
        List<Student> students = new ArrayList<>();
        students.add(make("22CS001", "Aarav", "Sharma", "Computer Science", 4, 8.9, LocalDate.of(2003, 4, 12)));
        students.add(make("22CS002", "Ananya", "Reddy", "Computer Science", 4, 9.2, LocalDate.of(2003, 8, 3)));
        students.add(make("23CS014", "Karthik", "Naidu", "Computer Science", 3, 8.1, LocalDate.of(2004, 1, 21)));
        students.add(make("23IT007", "Sneha", "Patel", "Information Technology", 3, 8.6, LocalDate.of(2004, 6, 17)));
        students.add(make("24IT021", "Rohan", "Mehta", "Information Technology", 2, 7.4, LocalDate.of(2005, 2, 9)));
        students.add(make("22EC010", "Divya", "Kumar", "Electronics", 4, 8.3, LocalDate.of(2003, 11, 30)));
        students.add(make("23EC018", "Vikram", "Singh", "Electronics", 3, 7.8, LocalDate.of(2004, 9, 5)));
        students.add(make("24EE005", "Meera", "Iyer", "Electrical", 2, 8.8, LocalDate.of(2005, 3, 14)));
        students.add(make("22ME031", "Harsha", "Vardhan", "Mechanical", 4, 7.2, LocalDate.of(2003, 7, 25)));
        students.add(make("25CS044", "Lakshmi", "Prasad", "Computer Science", 1, 8.0, LocalDate.of(2006, 5, 2)));
        students.add(make("25CE012", "Arjun", "Das", "Civil", 1, 7.6, LocalDate.of(2006, 10, 19)));
        students.add(make("24ME027", "Pooja", "Nair", "Mechanical", 2, 8.4, LocalDate.of(2005, 12, 8)));
        repository.saveAll(students);
        log.info("Seeded {} demo students", students.size());
    }

    private Student make(String roll, String first, String last, String dept, int year, double cgpa, LocalDate dob) {
        Student s = new Student();
        s.setRollNumber(roll);
        s.setFirstName(first);
        s.setLastName(last);
        s.setEmail((first + "." + last + "@example.com").toLowerCase());
        s.setPhone("98765" + String.format("%05d", Math.abs(roll.hashCode()) % 100000));
        s.setDepartment(dept);
        s.setYearOfStudy(year);
        s.setCgpa(cgpa);
        s.setDateOfBirth(dob);
        return s;
    }
}
