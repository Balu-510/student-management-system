package com.studentmanagement.dto;

import java.util.Map;

/**
 * Aggregate numbers shown on the dashboard.
 */
public record StudentStats(
        long totalStudents,
        double averageCgpa,
        Map<String, Long> byDepartment
) {
}
