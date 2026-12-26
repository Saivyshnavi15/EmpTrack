package com.emptrack.service;

import com.emptrack.dto.CreateUserAccountRequest;
import com.emptrack.dto.UserResponse;
import com.emptrack.entity.Employee;
import com.emptrack.entity.Role;
import com.emptrack.entity.User;
import com.emptrack.exception.BusinessException;
import com.emptrack.exception.DuplicateResourceException;
import com.emptrack.exception.ResourceNotFoundException;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.repository.UserRepository;
import com.emptrack.security.CustomUserDetails;
import com.emptrack.util.EmployeeMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmployeeMapper employeeMapper;

    @Transactional
    public UserResponse createEmployeeUserAccount(CreateUserAccountRequest request) {
        Employee employee = employeeRepository.findWithDetailsById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + request.getEmployeeId()));

        if (userRepository.existsByEmployeeId(employee.getId())) {
            throw new DuplicateResourceException("A login account already exists for employee " + employee.getEmployeeCode() + ".");
        }

        if (userRepository.existsByEmailIgnoreCase(employee.getEmail())) {
            throw new DuplicateResourceException("A user account already uses email '" + employee.getEmail() + "'.");
        }

        User user = User.builder()
                .email(employee.getEmail().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword().trim()))
                .role(Role.EMPLOYEE)
                .enabled(true)
                .employee(employee)
                .build();

        User saved = userRepository.save(user);
        return employeeMapper.toUserResponse(saved);
    }

    @Transactional
    public UserResponse updateUserStatus(Long userId, boolean enabled, CustomUserDetails currentAdmin) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found with id: " + userId));

        if (currentAdmin != null && currentAdmin.getUserId().equals(userId) && !enabled) {
            throw new BusinessException("You cannot deactivate your own administrator account.");
        }

        user.setEnabled(enabled);
        User saved = userRepository.save(user);
        return employeeMapper.toUserResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAllByOrderByIdAsc().stream()
                .map(employeeMapper::toUserResponse)
                .toList();
    }
}
