package com.example.mall.config;

import com.example.mall.entity.*;
import com.example.mall.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SkuRepository skuRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private AfterSaleRepository afterSaleRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return;
        }

        // 1. Create Users
        User consumer = User.builder()
                .email("consumer@test.com")
                .passwordHash(passwordEncoder.encode("123456"))
                .nickname("TestConsumer")
                .role(Role.CONSUMER)
                .avatar("https://api.dicebear.com/7.x/avataaars/svg?seed=TestConsumer")
                .build();
        userRepository.save(consumer);

        User merchant = User.builder()
                .email("merchant@test.com")
                .passwordHash(passwordEncoder.encode("123456"))
                .nickname("TestMerchant")
                .role(Role.MERCHANT)
                .avatar("https://api.dicebear.com/7.x/avataaars/svg?seed=TestMerchant")
                .build();
        userRepository.save(merchant);

        // 1.1 Create Address for Consumer
        Address consumerAddress = Address.builder()
                .user(consumer)
                .recipientName("Test Consumer")
                .phone("+1 234 567 8900")
                .addressLine("123 Main St, New York, NY")
                .city("New York")
                .state("NY")
                .zipCode("10001")
                .isDefault(true)
                .build();
        addressRepository.save(consumerAddress);

        // 2. Create Store
        Store store = Store.builder()
                .merchant(merchant)
                .name("Flower Shop")
                .description("The best flower shop in town")
                .status("ACTIVE")
                .build();
        storeRepository.save(store);

        // 3. Create Categories
        Category electronics = Category.builder().name("Electronics").build();
        categoryRepository.save(electronics);

        Category clothing = Category.builder().name("Clothing").build();
        categoryRepository.save(clothing);

        // 3.1 Create Plant Categories
        Category succulentPlants = Category.builder().name("Succulent Plants").build();
        categoryRepository.save(succulentPlants);

        Category cacti = Category.builder().name("Cactaceae / Cacti").build();
        categoryRepository.save(cacti);

        Category lowMaintenancePlants = Category.builder().name("Low-maintenance Plants").build();
        categoryRepository.save(lowMaintenancePlants);

        // 4. Create Products & SKUs
        Product p1 = Product.builder()
                .store(store)
                .category(electronics)
                .name("Wireless Bluetooth Headphones")
                .description("High-quality wireless headphones with noise cancellation")
                .basePrice(new BigDecimal("99.99"))
                .status(ProductStatus.PUBLISHED)
                .tags("wireless,audio,bluetooth")
                .images("[\"https://picsum.photos/seed/headphones/80/80\"]")
                .build();
        productRepository.save(p1);

        Sku s1 = Sku.builder()
                .product(p1)
                .skuCode("WH-001")
                .name("Standard Edition")
                .description("High-quality wireless headphones with noise cancellation and 30-hour battery life")
                .price(new BigDecimal("99.99"))
                .stockQuantity(150)
                .lowStockThreshold(10)
                .build();
        skuRepository.save(s1);

        Product p2 = Product.builder()
                .store(store)
                .category(electronics)
                .name("Smart Watch Pro")
                .description("Advanced smartwatch with health monitoring")
                .basePrice(new BigDecimal("199.99"))
                .status(ProductStatus.PUBLISHED)
                .tags("smartwatch,fitness,health")
                .images("[\"https://picsum.photos/seed/watch/80/80\"]")
                .build();
        productRepository.save(p2);

        Sku s2 = Sku.builder()
                .product(p2)
                .skuCode("SW-002")
                .name("Pro Edition")
                .description("Advanced smartwatch with health monitoring, GPS tracking, and 7-day battery life")
                .price(new BigDecimal("179.99"))
                .stockQuantity(85)
                .lowStockThreshold(15)
                .build();
        skuRepository.save(s2);

        // 5. Create Orders & Transactions for Analytics
        for (int i = 0; i < 10; i++) {
            LocalDateTime orderDate = LocalDateTime.now().minusDays((int) (Math.random() * 7)).minusHours((int) (Math.random() * 24));
            BigDecimal amount = new BigDecimal(50 + Math.random() * 200).setScale(2, BigDecimal.ROUND_HALF_UP);
            
            Order order = Order.builder()
                    .id("ORD-MOCK-" + i)
                    .user(consumer)
                    .store(store)
                    .status(OrderStatus.DELIVERED)
                    .paymentStatus(PaymentStatus.PAID)
                    .orderDate(orderDate)
                    .totalAmount(amount)
                    .subtotal(amount.multiply(new BigDecimal("0.9")))
                    .shippingAmount(BigDecimal.ZERO)
                    .taxAmount(amount.multiply(new BigDecimal("0.1")))
                    .discountAmount(BigDecimal.ZERO)
                    .shippingAddress("Mock Address " + i)
                    .build();
            orderRepository.save(order);

            // Add an order item for each order to make top 5 SKUs work
            OrderItem item = OrderItem.builder()
                    .order(order)
                    .sku(i % 2 == 0 ? s1 : s2)
                    .quantity(1 + (int)(Math.random() * 3))
                    .unitPrice(i % 2 == 0 ? s1.getPrice() : s2.getPrice())
                    .name(i % 2 == 0 ? p1.getName() : p2.getName())
                    .build();
            orderItemRepository.save(item);

            Transaction transaction = Transaction.builder()
                    .order(order)
                    .store(store)
                    .amount(amount)
                    .type("INCOME")
                    .createdAt(orderDate)
                    .build();
            transactionRepository.save(transaction);
        }

        // 6. Create AfterSale Requests
        AfterSale as1 = AfterSale.builder()
                .user(consumer)
                .order(orderRepository.findAll().get(0))
                .store(store)
                .type(AfterSaleType.REFUND)
                .status(AfterSaleStatus.PENDING)
                .reason("Defective product")
                .amount(new BigDecimal("99.99"))
                .build();
        afterSaleRepository.save(as1);

        AfterSale as2 = AfterSale.builder()
                .user(consumer)
                .order(orderRepository.findAll().get(1))
                .store(store)
                .type(AfterSaleType.RETURN)
                .status(AfterSaleStatus.APPROVED)
                .reason("Size not fit")
                .amount(new BigDecimal("179.99"))
                .build();
        afterSaleRepository.save(as2);

        System.out.println("Mock data initialized successfully in flower_shop_db!");
    }
}
