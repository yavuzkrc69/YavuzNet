package backend.controller;

import backend.dto.SyncUserRequest;
import backend.dto.UserResponse;
import backend.exception.BadRequestException;
import backend.service.UserService;
import com.google.firebase.auth.FirebaseToken;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    @PostMapping("/sync")
    public ResponseEntity<UserResponse> syncUser(
            HttpServletRequest httpRequest,
            @RequestBody(required = false) SyncUserRequest request) {

        FirebaseToken token = (FirebaseToken) httpRequest.getAttribute("firebaseToken");
        if (token == null) {
            throw new BadRequestException("Geçerli bir Firebase kimlik doğrulama token'ı bulunamadı.");
        }
        return ResponseEntity.ok(userService.syncUser(token, request));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(Authentication authentication) {
        return ResponseEntity.ok(userService.getUserProfile(authentication.getName()));
    }
}