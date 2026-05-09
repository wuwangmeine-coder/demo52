package com.example.mall.dto;

import com.example.mall.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private Long id;
    private String email;
    private String nickname;
    private Role role;
    private String avatar;

    private String storeName;

    private String contactPhone;
}
