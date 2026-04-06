package com.zorvyn.finance.seed;

import com.zorvyn.finance.entity.FinancialRecord;
import com.zorvyn.finance.entity.User;
import com.zorvyn.finance.entity.enums.RecordType;
import com.zorvyn.finance.entity.enums.Role;
import com.zorvyn.finance.repository.FinancialRecordRepository;
import com.zorvyn.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final FinancialRecordRepository financialRecordRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded, skipping...");
            return;
        }

        // --- Default admin: zorvyn123 / zorvyn1234 ---
        User admin = userRepository.save(User.builder()
                .username("zorvyn123")
                .email("admin@zorvyn.io")
                .passwordHash(passwordEncoder.encode("zorvyn1234"))
                .fullName("Somesh Shukla")
                .role(Role.ROLE_ADMIN)
                .isActive(true)
                .build());

        User analyst = userRepository.save(User.builder()
                .username("analyst")
                .email("analyst@zorvyn.io")
                .passwordHash(passwordEncoder.encode("password123"))
                .fullName("Analyst User")
                .role(Role.ROLE_ANALYST)
                .isActive(true)
                .build());

        userRepository.save(User.builder()
                .username("viewer")
                .email("viewer@zorvyn.io")
                .passwordHash(passwordEncoder.encode("password123"))
                .fullName("Viewer User")
                .role(Role.ROLE_VIEWER)
                .isActive(true)
                .build());

        log.info("Default admin seeded — username: zorvyn123 / password: zorvyn1234");

        List<FinancialRecord> records = new ArrayList<>();
        Random random = new Random(42);

        // Income definitions: category, description pairs, min amount, max amount
        String[][] incomeData = {
                {"Salary", "Monthly salary payment"},
                {"Salary", "Performance bonus payout"},
                {"Freelance", "Freelance web development project"},
                {"Freelance", "Freelance consulting engagement"},
                {"Investment Returns", "Quarterly investment portfolio returns"},
                {"Investment Returns", "Stock market capital gains"},
                {"Consulting", "Strategic consulting for enterprise client"},
                {"Consulting", "IT infrastructure consulting"},
                {"Product Sales", "SaaS product subscription revenue"},
                {"Product Sales", "E-commerce platform monthly sales"},
                {"Product Sales", "Digital product license sales"},
                {"Dividends", "Quarterly stock dividend income"},
                {"Dividends", "Mutual fund dividend distribution"},
                {"Rental Income", "Commercial property rental payment"},
                {"Rental Income", "Co-working space sublease income"},
        };

        // Expense definitions: category, description pairs
        String[][] expenseData = {
                {"Office Rent", "Monthly office space rental"},
                {"Office Rent", "Co-working space monthly membership"},
                {"Software Licenses", "Annual software subscription renewal"},
                {"Software Licenses", "IDE and developer tools licenses"},
                {"Software Licenses", "Design tool suite subscription"},
                {"Marketing", "Q1 marketing campaign"},
                {"Marketing", "Social media advertising spend"},
                {"Marketing", "Content marketing and SEO services"},
                {"Marketing", "Trade show booth and materials"},
                {"Travel", "Client site visit travel expenses"},
                {"Travel", "Conference attendance and accommodation"},
                {"Travel", "Team offsite retreat expenses"},
                {"Utilities", "Monthly electricity and water bill"},
                {"Utilities", "Internet and phone service"},
                {"Payroll", "Monthly staff payroll processing"},
                {"Payroll", "Contractor payments"},
                {"Payroll", "Employee benefits and insurance premiums"},
                {"Equipment", "New laptop and peripherals purchase"},
                {"Equipment", "Office furniture upgrade"},
                {"Equipment", "Server hardware replacement"},
                {"Insurance", "Business liability insurance premium"},
                {"Insurance", "Cyber security insurance policy"},
                {"Legal", "Legal retainer and advisory fees"},
                {"Legal", "Contract review and IP filing"},
                {"Cloud Services", "AWS monthly infrastructure cost"},
                {"Cloud Services", "Google Cloud platform services"},
                {"Cloud Services", "Database hosting and backup services"},
        };

        User[] creators = {admin, analyst};
        LocalDate today = LocalDate.now();

        // Generate income records spread across last 12 months
        for (int month = 0; month < 12; month++) {
            int incomeCount = 2 + random.nextInt(2); // 2-3 income records per month
            for (int i = 0; i < incomeCount; i++) {
                String[] income = incomeData[random.nextInt(incomeData.length)];
                int day = 1 + random.nextInt(27);
                LocalDate recordDate = today.minusMonths(month).withDayOfMonth(day);
                BigDecimal amount = BigDecimal.valueOf(2000 + random.nextInt(48001))
                        .setScale(2, RoundingMode.HALF_UP);
                User creator = creators[random.nextInt(creators.length)];

                records.add(FinancialRecord.builder()
                        .amount(amount)
                        .type(RecordType.INCOME)
                        .category(income[0])
                        .description(income[1])
                        .recordDate(recordDate)
                        .createdBy(creator)
                        .build());
            }
        }

        // Generate expense records spread across last 12 months
        for (int month = 0; month < 12; month++) {
            int expenseCount = 3 + random.nextInt(3); // 3-5 expense records per month
            for (int i = 0; i < expenseCount; i++) {
                String[] expense = expenseData[random.nextInt(expenseData.length)];
                int day = 1 + random.nextInt(27);
                LocalDate recordDate = today.minusMonths(month).withDayOfMonth(day);
                BigDecimal amount = BigDecimal.valueOf(200 + random.nextInt(14801))
                        .setScale(2, RoundingMode.HALF_UP);
                User creator = creators[random.nextInt(creators.length)];

                records.add(FinancialRecord.builder()
                        .amount(amount)
                        .type(RecordType.EXPENSE)
                        .category(expense[0])
                        .description(expense[1])
                        .recordDate(recordDate)
                        .createdBy(creator)
                        .build());
            }
        }

        financialRecordRepository.saveAll(records);

        log.info("Seed data loaded: {} users, {} records", userRepository.count(), records.size());
    }
}
