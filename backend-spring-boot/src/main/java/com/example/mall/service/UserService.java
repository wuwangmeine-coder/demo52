package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.entity.Role;
import com.example.mall.entity.User;
import com.example.mall.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public ApiResponse<Void> updateRoleToMerchant(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setRole(Role.MERCHANT);
        userRepository.save(user);
        
        return ApiResponse.success(null);
    }
}
