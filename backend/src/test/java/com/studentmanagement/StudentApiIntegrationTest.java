package com.studentmanagement;

import com.studentmanagement.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class StudentApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudentRepository repository;

    @BeforeEach
    void cleanDatabase() {
        repository.deleteAll();
    }

    private static String studentJson(String roll, String email) {
        return """
                {
                  "rollNumber": "%s",
                  "firstName": "Asha",
                  "lastName": "Verma",
                  "email": "%s",
                  "phone": "9876543210",
                  "department": "Computer Science",
                  "yearOfStudy": 3,
                  "cgpa": 8.5,
                  "dateOfBirth": "2004-05-20"
                }
                """.formatted(roll, email);
    }

    @Test
    void createsAndFetchesStudent() throws Exception {
        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("22cs100", "Asha.Verma@Example.com")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.rollNumber", is("22CS100")))
                .andExpect(jsonPath("$.email", is("asha.verma@example.com")));

        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements", is(1)))
                .andExpect(jsonPath("$.content", hasSize(1)));
    }

    @Test
    void rejectsInvalidPayloadWithFieldErrors() throws Exception {
        String invalid = """
                {
                  "rollNumber": "",
                  "firstName": "",
                  "lastName": "Verma",
                  "email": "not-an-email",
                  "department": "Computer Science",
                  "yearOfStudy": 9,
                  "cgpa": 11.5,
                  "dateOfBirth": "2004-05-20"
                }
                """;

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalid))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("Validation failed")))
                .andExpect(jsonPath("$.fieldErrors.firstName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.yearOfStudy").exists())
                .andExpect(jsonPath("$.fieldErrors.cgpa").exists());
    }

    @Test
    void rejectsDuplicateEmailAndRollNumber() throws Exception {
        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("22CS101", "dup@example.com")))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("22CS101", "dup@example.com")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.rollNumber").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists());
    }

    @Test
    void searchesByNameAndFiltersByDepartment() throws Exception {
        mockMvc.perform(post("/api/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(studentJson("22CS102", "one@example.com"))).andExpect(status().isCreated());
        mockMvc.perform(post("/api/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(studentJson("22CS103", "two@example.com")
                        .replace("Asha", "Bharat").replace("Computer Science", "Mechanical")))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/students").param("q", "bhar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements", is(1)))
                .andExpect(jsonPath("$.content[0].firstName", is("Bharat")));

        mockMvc.perform(get("/api/students").param("department", "Computer Science"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements", is(1)))
                .andExpect(jsonPath("$.content[0].firstName", is("Asha")));
    }

    @Test
    void updatesAndDeletesStudent() throws Exception {
        String body = mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("22CS104", "upd@example.com")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long id = repository.findAll().get(0).getId();

        mockMvc.perform(put("/api/students/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("22CS104", "upd@example.com").replace("Asha", "Meena")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName", is("Meena")));

        mockMvc.perform(delete("/api/students/" + id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/students/" + id))
                .andExpect(status().isNotFound());
    }

    @Test
    void returnsStatistics() throws Exception {
        mockMvc.perform(post("/api/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(studentJson("22CS105", "stat@example.com"))).andExpect(status().isCreated());

        mockMvc.perform(get("/api/students/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents", is(1)))
                .andExpect(jsonPath("$.averageCgpa", is(8.5)))
                .andExpect(jsonPath("$.byDepartment['Computer Science']", is(1)));
    }

    @Test
    void healthEndpointIsUp() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("UP")));
    }
}
