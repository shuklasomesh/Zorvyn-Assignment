package com.zorvyn.finance.dto.request;

import com.zorvyn.finance.entity.enums.Role;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateRoleRequest {

    @NotNull(message = "Role is required")
    private Role role;
}
