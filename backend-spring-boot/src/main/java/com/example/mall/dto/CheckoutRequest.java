package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.validation.constraints.NotEmpty;
import javax.validation.constraints.NotNull;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutRequest {
    @NotEmpty
    private List<CheckoutItem> items;
    
    @NotNull
    private Long addressId;
    
    private String couponCode;

    private String notes;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CheckoutItem {
        @NotNull
        private Long skuId;
        @NotNull
        private Integer quantity;
    }
}
