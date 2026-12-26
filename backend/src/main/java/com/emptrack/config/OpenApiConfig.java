package com.emptrack.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI empTrackOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("EmpTrack Employee Management System API")
                        .version("1.0.0")
                        .description("REST API documentation for EmpTrack. Authentication uses an HttpOnly JWT cookie (`EMPTRACK_TOKEN`) paired with CSRF protection (`XSRF-TOKEN` cookie / `X-XSRF-TOKEN` header).")
                        .contact(new Contact().name("EmpTrack Development Team")))
                .components(new Components()
                        .addSecuritySchemes("cookieAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.COOKIE)
                                .name("EMPTRACK_TOKEN")));
    }
}
