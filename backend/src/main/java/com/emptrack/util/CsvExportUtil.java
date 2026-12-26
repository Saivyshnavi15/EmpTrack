package com.emptrack.util;

import com.emptrack.dto.EmployeeResponse;

import java.nio.charset.StandardCharsets;
import java.util.List;

public final class CsvExportUtil {

    private CsvExportUtil() {
    }

    public static byte[] employeesToCsv(List<EmployeeResponse> employees) {
        StringBuilder sb = new StringBuilder();
        // UTF-8 BOM helps Excel open INR/Unicode cleanly
        sb.append('\uFEFF');
        sb.append("Employee ID,First Name,Last Name,Email,Phone Number,Gender,Department,Designation,Monthly Salary (INR),Joining Date,Status,Address\r\n");

        for (EmployeeResponse e : employees) {
            sb.append(escape(e.getEmployeeCode())).append(',')
              .append(escape(e.getFirstName())).append(',')
              .append(escape(e.getLastName())).append(',')
              .append(escape(e.getEmail())).append(',')
              .append(escape(e.getPhoneNumber())).append(',')
              .append(escape(e.getGender() != null ? e.getGender().name() : "")).append(',')
              .append(escape(e.getDepartmentName())).append(',')
              .append(escape(e.getDesignation())).append(',')
              .append(escape(e.getSalary() != null ? e.getSalary().toPlainString() : "0.00")).append(',')
              .append(escape(e.getJoiningDate() != null ? e.getJoiningDate().toString() : "")).append(',')
              .append(escape(e.getEmploymentStatus() != null ? e.getEmploymentStatus().name() : "")).append(',')
              .append(escape(e.getAddress()))
              .append("\r\n");
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private static String escape(String value) {
        if (value == null) {
            return "";
        }
        // Prevent CSV formula injection in spreadsheet tools
        String safe = value;
        if (!safe.isEmpty() && (safe.startsWith("=") || safe.startsWith("+") || safe.startsWith("-") || safe.startsWith("@"))) {
            safe = "'" + safe;
        }
        if (safe.contains(",") || safe.contains("\"") || safe.contains("\n") || safe.contains("\r")) {
            return "\"" + safe.replace("\"", "\"\"") + "\"";
        }
        return safe;
    }
}
