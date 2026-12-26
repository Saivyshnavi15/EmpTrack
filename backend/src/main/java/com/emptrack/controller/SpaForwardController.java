package com.emptrack.controller;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Forwards React Router client-side routes to static/index.html when the
 * compiled frontend bundle is packaged inside Spring Boot (production/Docker).
 * Never intercepts /api/**, /swagger-ui/**, or /v3/api-docs/**.
 */
@Controller
public class SpaForwardController {

    private static final Resource INDEX_HTML = new ClassPathResource("static/index.html");

    @GetMapping(value = {
            "/",
            "/login",
            "/admin",
            "/admin/",
            "/admin/{path:[^\\.]*}",
            "/admin/{path:[^\\.]*}/{subpath:[^\\.]*}",
            "/admin/{path:[^\\.]*}/{subpath:[^\\.]*}/{leaf:[^\\.]*}",
            "/employee",
            "/employee/",
            "/employee/{path:[^\\.]*}",
            "/employee/{path:[^\\.]*}/{subpath:[^\\.]*}"
    })
    public String forwardToSpa() {
        if (INDEX_HTML.exists()) {
            return "forward:/index.html";
        }
        return "redirect:/swagger-ui/index.html";
    }
}
