package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ReviewCreateRequest;
import com.example.mall.dto.ReviewDto;
import com.example.mall.entity.Product;
import com.example.mall.entity.Review;
import com.example.mall.entity.ReviewLike;
import com.example.mall.entity.User;
import com.example.mall.repository.ProductRepository;
import com.example.mall.repository.ReviewLikeRepository;
import com.example.mall.repository.ReviewRepository;
import com.example.mall.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private ReviewLikeRepository reviewLikeRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    public ApiResponse<ReviewDto.ReviewListResponse> getProductReviews(Long productId) {
        List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);

        Long currentUserId = getCurrentUserId();

        List<Long> reviewIds = reviews.stream().map(Review::getId).collect(Collectors.toList());
        Set<Long> likedReviewIds = new HashSet<>();
        if (currentUserId != null && !reviewIds.isEmpty()) {
            List<ReviewLike> likes = reviewLikeRepository.findByUserIdAndReviewIdIn(currentUserId, reviewIds);
            likedReviewIds = likes.stream().map(like -> like.getReview().getId()).collect(Collectors.toSet());
        }

        Set<Long> finalLikedReviewIds = likedReviewIds;
        List<ReviewDto> reviewDtos = reviews.stream().map(review -> toDto(review, finalLikedReviewIds.contains(review.getId()))).collect(Collectors.toList());

        ReviewDto.ReviewSummary summary = buildSummary(productId);

        ReviewDto.ReviewListResponse response = ReviewDto.ReviewListResponse.builder()
                .reviews(reviewDtos)
                .summary(summary)
                .build();

        return ApiResponse.success(response);
    }

    @Transactional
    public ApiResponse<ReviewDto> createReview(ReviewCreateRequest request) {
        Long currentUserId = getCurrentUserId();
        if (currentUserId == null) {
            return ApiResponse.error("Authentication required");
        }

        Optional<User> userOpt = userRepository.findById(currentUserId);
        if (!userOpt.isPresent()) {
            return ApiResponse.error("User not found");
        }

        Optional<Product> productOpt = productRepository.findById(request.getProductId());
        if (!productOpt.isPresent()) {
            return ApiResponse.error("Product not found");
        }

        String imagesJson = null;
        if (request.getImageUrls() != null && !request.getImageUrls().isEmpty()) {
            imagesJson = String.join(",", request.getImageUrls());
        }

        Review review = Review.builder()
                .product(productOpt.get())
                .user(userOpt.get())
                .rating(request.getRating())
                .title(request.getTitle())
                .content(request.getContent())
                .images(imagesJson)
                .likeCount(0)
                .build();

        Review saved = reviewRepository.save(review);

        return ApiResponse.success(toDto(saved, false));
    }

    @Transactional
    public ApiResponse<ReviewDto> toggleLike(Long reviewId) {
        Long currentUserId = getCurrentUserId();
        if (currentUserId == null) {
            return ApiResponse.error("Authentication required");
        }

        Optional<Review> reviewOpt = reviewRepository.findById(reviewId);
        if (!reviewOpt.isPresent()) {
            return ApiResponse.error("Review not found");
        }

        Review review = reviewOpt.get();

        Optional<ReviewLike> existingLike = reviewLikeRepository.findByReviewIdAndUserId(reviewId, currentUserId);

        boolean liked;
        if (existingLike.isPresent()) {
            reviewLikeRepository.deleteByReviewIdAndUserId(reviewId, currentUserId);
            review.setLikeCount(Math.max(0, review.getLikeCount() - 1));
            liked = false;
        } else {
            ReviewLike like = ReviewLike.builder()
                    .review(review)
                    .user(User.builder().id(currentUserId).build())
                    .build();
            reviewLikeRepository.save(like);
            review.setLikeCount(review.getLikeCount() + 1);
            liked = true;
        }

        reviewRepository.save(review);

        return ApiResponse.success(toDto(review, liked));
    }

    private ReviewDto.ReviewSummary buildSummary(Long productId) {
        long totalReviews = reviewRepository.countByProductId(productId);
        Double avgRating = reviewRepository.getAverageRatingByProductId(productId);

        Map<Integer, Long> breakdown = new HashMap<>();
        breakdown.put(5, 0L);
        breakdown.put(4, 0L);
        breakdown.put(3, 0L);
        breakdown.put(2, 0L);
        breakdown.put(1, 0L);

        List<Object[]> ratingData = reviewRepository.getRatingBreakdownByProductId(productId);
        for (Object[] row : ratingData) {
            Integer rating = (Integer) row[0];
            Long count = (Long) row[1];
            breakdown.put(rating, count);
        }

        return ReviewDto.ReviewSummary.builder()
                .totalReviews(totalReviews)
                .averageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0)
                .ratingBreakdown(breakdown)
                .build();
    }

    private ReviewDto toDto(Review review, boolean likedByCurrentUser) {
        User user = review.getUser();
        String userName = user != null ? (user.getNickname() != null ? user.getNickname() : user.getEmail()) : "Anonymous";
        String userAvatar = user != null ? user.getAvatar() : null;
        String userInitials = getInitials(userName);

        List<String> imageList = new ArrayList<>();
        if (review.getImages() != null && !review.getImages().trim().isEmpty()) {
            imageList = Arrays.stream(review.getImages().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
        }

        return ReviewDto.builder()
                .id(review.getId())
                .productId(review.getProduct() != null ? review.getProduct().getId() : null)
                .userId(user != null ? user.getId() : null)
                .userName(userName)
                .userAvatar(userAvatar)
                .userInitials(userInitials)
                .rating(review.getRating())
                .title(review.getTitle())
                .content(review.getContent())
                .images(imageList)
                .likeCount(review.getLikeCount() != null ? review.getLikeCount() : 0)
                .likedByCurrentUser(likedByCurrentUser)
                .createdAt(review.getCreatedAt())
                .updatedAt(review.getUpdatedAt())
                .build();
    }

    private String getInitials(String name) {
        if (name == null || name.trim().isEmpty()) {
            return "AN";
        }
        String[] parts = name.trim().split("\\s+");
        StringBuilder initials = new StringBuilder();
        for (int i = 0; i < Math.min(parts.length, 2); i++) {
            if (!parts[i].isEmpty()) {
                initials.append(Character.toUpperCase(parts[i].charAt(0)));
            }
        }
        return initials.length() > 0 ? initials.toString() : "AN";
    }

    private Long getCurrentUserId() {
        try {
            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            if (email == null || "anonymousUser".equals(email)) {
                return null;
            }
            Optional<User> user = userRepository.findByEmail(email);
            return user.map(User::getId).orElse(null);
        } catch (Exception e) {
            return null;
        }
    }
}
