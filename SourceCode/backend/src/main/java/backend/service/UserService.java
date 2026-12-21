package backend.service;

import backend.dto.SyncUserRequest;
import backend.dto.UserResponse;
import backend.entity.Role;
import backend.entity.User;
import backend.exception.ResourceNotFoundException;
import backend.repository.UserRepository;
import com.google.firebase.auth.FirebaseToken;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public UserResponse syncUser(FirebaseToken token, SyncUserRequest request) {
        String uid = token.getUid();
        String email = token.getEmail();

        User user = userRepository.findByFirebaseUid(uid).orElseGet(() ->
                userRepository.findByEmail(email).map(existingUser -> {
                    existingUser.setFirebaseUid(uid);
                    return userRepository.save(existingUser);
                }).orElseGet(() -> {
                    String fullName = (request != null && request.getFullName() != null && !request.getFullName().isBlank())
                            ? request.getFullName()
                            : (token.getName() != null ? token.getName() : email.split("@")[0]);

                    Role assignedRole = "admin@cloudhost.com".equalsIgnoreCase(email) ? Role.ADMIN : Role.USER;

                    User newUser = User.builder()
                            .firebaseUid(uid)
                            .email(email)
                            .fullName(fullName)
                            .role(assignedRole)
                            .build();
                    return userRepository.save(newUser);
                })
        );

        return toResponse(user);
    }

    public User getCurrentUser(String firebaseUid) {
        return userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı veritabanında bulunamadı."));
    }

    public UserResponse getUserProfile(String firebaseUid) {
        return toResponse(getCurrentUser(firebaseUid));
    }

    private UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .build();
    }
}