package com.zorvyn.finance.service;

import com.zorvyn.finance.dto.request.UpdateRoleRequest;
import com.zorvyn.finance.dto.response.UserDTO;
import com.zorvyn.finance.entity.User;
import com.zorvyn.finance.entity.enums.AuditAction;
import com.zorvyn.finance.exception.ResourceNotFoundException;
import com.zorvyn.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public Page<UserDTO> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable)
                .map(this::mapToUserDTO);
    }

    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return mapToUserDTO(user);
    }

    public UserDTO updateUserRole(Long id, UpdateRoleRequest request, String performedByUsername) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        String oldRole = user.getRole().name();
        user.setRole(request.getRole());
        User savedUser = userRepository.save(user);

        auditLogService.logAction(performedByUsername, AuditAction.UPDATE, "User", id,
                "role: " + oldRole, "role: " + request.getRole().name());

        log.info("User {} role updated from {} to {} by {}", user.getUsername(), oldRole,
                request.getRole().name(), performedByUsername);

        return mapToUserDTO(savedUser);
    }

    public UserDTO updateUserStatus(Long id, boolean active, String performedByUsername) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        boolean oldStatus = user.isActive();
        user.setActive(active);
        User savedUser = userRepository.save(user);

        auditLogService.logAction(performedByUsername, AuditAction.UPDATE, "User", id,
                "isActive: " + oldStatus, "isActive: " + active);

        log.info("User {} status updated from {} to {} by {}", user.getUsername(), oldStatus,
                active, performedByUsername);

        return mapToUserDTO(savedUser);
    }

    public void deleteUser(Long id, String performedByUsername) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        user.setActive(false);
        userRepository.save(user);

        auditLogService.logAction(performedByUsername, AuditAction.DELETE, "User", id,
                null, "User deactivated");

        log.info("User {} deactivated by {}", user.getUsername(), performedByUsername);
    }

    private UserDTO mapToUserDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
