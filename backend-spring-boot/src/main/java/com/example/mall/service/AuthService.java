package com.example.mall.service;

import com.example.mall.dto.*;
import com.example.mall.entity.User;
import com.example.mall.repository.UserRepository;
import com.example.mall.util.JwtTokenUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public ApiResponse<AuthResponse> register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ApiResponse.error("Email already registered");
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .nickname(request.getNickname())
                .role(request.getRole())
                .avatar(request.getAvatar())
                .build();

        userRepository.save(user);

        return login(new AuthRequest(request.getEmail(), request.getPassword()));
    }

    public ApiResponse<AuthResponse> login(AuthRequest request) {
        String email = request.getEmail().trim();
        String password = request.getPassword();

        System.out.println("[LOGIN] Attempting login for email: " + email);

        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, password));

            System.out.println("[LOGIN] Authentication successful for: " + email);

            final UserDetails userDetails = userDetailsService.loadUserByUsername(email);
            final String token = jwtTokenUtil.generateToken(userDetails);

            User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));

            System.out.println("[LOGIN] User found - ID: " + user.getId() + ", Email: " + user.getEmail());

            UserDto userDto = UserDto.builder()
                    .id(user.getId())
                    .email(user.getEmail())
                    .nickname(user.getNickname())
                    .role(user.getRole())
                    .avatar(user.getAvatar())
                    .storeName(user.getStoreName())
                    .contactPhone(user.getContactPhone())
                    .build();

            return ApiResponse.success(new AuthResponse(token, userDto));
        } catch (BadCredentialsException e) {
            System.err.println("[LOGIN] Bad credentials for email: " + email + " - " + e.getMessage());
            return ApiResponse.error("Invalid email or password");
        } catch (UsernameNotFoundException e) {
            System.err.println("[LOGIN] User not found: " + email + " - " + e.getMessage());
            return ApiResponse.error("User not found with this email");
        } catch (Exception e) {
            System.err.println("[LOGIN] Login error for email: " + email);
            e.printStackTrace();
            return ApiResponse.error("Login failed: " + e.getMessage());
        }
    }

    @Transactional
    public ApiResponse<UserDto> updateAvatar(Long userId, String avatarUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setAvatar(avatarUrl);
        userRepository.save(user);

        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .role(user.getRole())
                .avatar(user.getAvatar())
                .build();

        return ApiResponse.success(userDto);
    }

    @Transactional
    public ApiResponse<UserDto> updateProfile(String nickname, String email, String storeName, String contactPhone) {
        String currentEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        System.out.println("[UPDATE-PROFILE] Current user email: " + currentEmail);

        User user = userRepository.findByEmail(currentEmail).orElseThrow(() -> new RuntimeException("User not found"));
        System.out.println("[UPDATE-PROFILE] Found user - ID: " + user.getId() + ", Current DB Email: " + user.getEmail());

        user.setNickname(nickname);
        System.out.println("[UPDATE-PROFILE] Set nickname to: " + nickname);

        if (email != null && !email.trim().isEmpty() && !email.trim().equals(currentEmail)) {
            String newEmail = email.trim();
            System.out.println("[UPDATE-PROFILE] Attempting to update email from '" + currentEmail + "' to '" + newEmail + "'");

            if (userRepository.findByEmail(newEmail).isPresent()) {
                System.err.println("[UPDATE-PROFILE] Error: Email already exists - " + newEmail);
                return ApiResponse.error("Email already exists");
            }
            user.setEmail(newEmail);
            System.out.println("[UPDATE-PROFILE] Email updated to: " + newEmail);
        } else {
            System.out.println("[UPDATE-PROFILE] Email not changed or empty");
        }

        if (storeName != null && !storeName.trim().isEmpty()) {
            user.setStoreName(storeName.trim());
            System.out.println("[UPDATE-PROFILE] StoreName updated to: " + storeName.trim());
        }

        if (contactPhone != null && !contactPhone.trim().isEmpty()) {
            user.setContactPhone(contactPhone.trim());
            System.out.println("[UPDATE-PROFILE] ContactPhone updated to: " + contactPhone.trim());
        }

        userRepository.save(user);
        System.out.println("[UPDATE-PROFILE] User saved. Final email in DB: " + user.getEmail());

        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .role(user.getRole())
                .avatar(user.getAvatar())
                .storeName(user.getStoreName())
                .contactPhone(user.getContactPhone())
                .build();

        return ApiResponse.success(userDto);
    }

    public ApiResponse<UserDto> getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));

        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .role(user.getRole())
                .avatar(user.getAvatar())
                .storeName(user.getStoreName())
                .contactPhone(user.getContactPhone())
                .build();

        return ApiResponse.success(userDto);
    }

    public Iterable<User> debugAllUsers() {
        return userRepository.findAll();
    }
}
