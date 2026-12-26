package com.emptrack.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "employee_code_sequence")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeCodeSequence {

    public static final Long SINGLETON_ID = 1L;

    @Id
    private Long id;

    @Column(name = "next_val", nullable = false)
    private Long nextVal;
}
