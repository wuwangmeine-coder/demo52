package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ReviewCreateRequest;
import com.example.mall.dto.ReviewDto;
import com.example.mall.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<ReviewDto.ReviewListResponse>> getProductReviews(@PathVariable Long productId) {
        ApiResponse<ReviewDto.ReviewListResponse> response = reviewService.getProductReviews(productId);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewDto>> createReview(@Valid @RequestBody ReviewCreateRequest request) {
        ApiResponse<ReviewDto> response = reviewService.createReview(request);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/{reviewId}/like")
    public ResponseEntity<ApiResponse<ReviewDto>> toggleLike(@PathVariable Long reviewId) {
        ApiResponse<ReviewDto> response = reviewService.toggleLike(reviewId);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }
}
