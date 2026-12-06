package com.authorservice.authorservice.request;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class AuthorRequest {
    @NotBlank(message = "Author Name can not be empty")
    private String name;
    private String info;
    @NotNull(message = "User ID can not be empty")
    private Long userId;
}
