package com.example.mall.repository;

import com.example.mall.entity.ConsumerMessage;
import com.example.mall.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConsumerMessageRepository extends JpaRepository<ConsumerMessage, Long> {

    List<ConsumerMessage> findByConsumerIdAndMerchantIdOrderByCreatedAtAsc(Long consumerId, Long merchantId);

    List<ConsumerMessage> findByConsumerIdAndMerchantIdAndIsReadFalseOrderByCreatedAtDesc(Long consumerId, Long merchantId);

    long countByConsumerIdAndMerchantIdAndIsReadFalse(Long consumerId, Long merchantId);

    @Query("SELECT DISTINCT m.merchant FROM ConsumerMessage m " +
           "WHERE m.consumer.id = :consumerId")
    List<User> findMerchantsByConsumerId(@Param("consumerId") Long consumerId);

    @Query("SELECT m FROM ConsumerMessage m " +
           "WHERE m.consumer.id = :consumerId AND m.merchant.id = :merchantId " +
           "ORDER BY m.createdAt DESC")
    Page<ConsumerMessage> findMessagesBetween(@Param("consumerId") Long consumerId,
                                               @Param("merchantId") Long merchantId,
                                               Pageable pageable);

    @Query("SELECT DISTINCT m.consumer FROM ConsumerMessage m " +
           "WHERE m.merchant.id = :merchantId")
    List<User> findConsumersByMerchantId(@Param("merchantId") Long merchantId);

    @Query("SELECT m FROM ConsumerMessage m " +
           "WHERE (m.consumer.id = :userId OR m.merchant.id = :userId) " +
           "AND m.order.id = :orderId " +
           "ORDER BY m.createdAt ASC")
    List<ConsumerMessage> findByUserIdAndOrderId(@Param("userId") Long userId,
                                                   @Param("orderId") Long orderId);
}
