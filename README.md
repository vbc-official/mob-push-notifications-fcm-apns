# Reliable Push Notifications via FCM and APNs with Deep-Link Routing (Thông báo Đẩy Tin cậy qua FCM và APNs kèm Deep-Link Routing)

> **Category / Danh mục:** Mobile, Desktop & Extensions | **Repository:** `vbc-official/mob-push-notifications-fcm-apns` | **License:** MIT

- **EN:** Implements end-to-end push notifications across APNs and FCM with token lifecycle management, rich payloads, silent background updates, and deep-link routing.
- **VI:** **Thông báo Đẩy Tin cậy qua FCM và APNs kèm Deep-Link Routing** - Triển khai thông báo đẩy đầu cuối trên APNs và FCM với quản lý vòng đời token, payload đa phương tiện, cập nhật nền âm thầm và định tuyến deep-link.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Reliable Push Notifications via FCM and APNs with Deep-Link Routing** (**Thông báo Đẩy Tin cậy qua FCM và APNs kèm Deep-Link Routing**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Integrating Firebase Cloud Messaging (FCM) and Apple Push Notification service (APNs).
- Handling notification taps from cold start, background, and foreground states.
- Implementing Notification Service Extensions on iOS or custom channels on Android 13+.

**Sample Prompts (EN / VI):**
- *"Use `mob-push-notifications-fcm-apns` to execute Reliable Push Notifications via FCM and APNs with Deep-Link Routing for my current project."*
- *"Áp dụng skill `mob-push-notifications-fcm-apns` (Thông báo Đẩy Tin cậy qua FCM và APNs kèm Deep-Link Routing) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Reliable Push Notifications via FCM and APNs with Deep-Link Routing."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Treat push tokens as ephemeral: sync on launch, token refresh, login, and revoke on logout.
- Respect OS permission timing: request notification permission contextually after explaining user value.
- Keep push payloads under 4 KB and pass entity IDs rather than sensitive PII in notification bodies.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Platform Credentials** | APNs Auth Key (.p8, Key ID, Team ID) and Firebase Service Account JSON. |
| **Notification Categories** | Transactional alerts, marketing, silent data sync, and actionable buttons. |
| **Android Channel Matrix** | Required Android NotificationChannels with importance levels and sound rules. |
| **Deep-Link Targets** | Mapping of notification payload type/id fields to app routes. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Platform Credentials": "<APNs Auth Key (.p8, Key ID, Team ID) and Firebas>",
  "Notification Categories": "<Transactional alerts, marketing, silent data syn>",
  "Android Channel Matrix": "<Required Android NotificationChannels with impor>",
  "Deep-Link Targets": "<Mapping of notification payload type/id fields t>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Configure APNs and FCM Project Credentials
  - Enable Push Notifications and Background Modes (Remote notifications) in Xcode capabilities.
  - Upload the .p8 APNs key to Firebase Console and configure google-services.json / GoogleService-Info.plist.

### Step 2: Implement Token Lifecycle and Permission Flow
  - Request POST_NOTIFICATIONS on Android 13+ and UNUserNotificationCenter authorization on iOS.
  - Upsert device token + platform + app_version to backend on refresh and delete binding on user sign-out.

### Step 3: Configure Android Channels and iOS Extensions
  - Create NotificationChannels at app startup on Android 8+ with explicit importance and grouping.
  - Add a NotificationServiceExtension on iOS if rich media attachments or payload decryption are required.

### Step 4: Handle Foreground, Background, and Cold-Start Taps
  - Implement foreground presentation handlers (in-app banner or system alert).
  - Queue cold-start notification intents until auth hydration and navigation graph mount complete.

### Step 5: Validate Delivery and Deep-Link Routing
  - Test killed-state, background, and foreground delivery on physical iOS and Android devices.
  - Verify invalid/unregistered token cleanup (UNREGISTERED / BadDeviceToken) on the backend.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- APNs and FCM payload limit is 4,096 bytes; keep payloads compact and fetch full details in-app.
- Always include mutable-content: 1 on iOS when using NotificationServiceExtension.
- Android 12+ requires PendingIntent.FLAG_IMMUTABLE and trampoline-free direct Activity launches.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Dropping deep-link navigation on cold start because the router is not yet mounted when the tap event fires.
- [!] Leaving device tokens bound to a previous user account after logout, causing cross-account notification leaks.
- [!] Using high-priority silent pushes excessively, causing iOS/Android OS throttling.

### Verification Checklist
- [ ] Configured APNs .p8 key, FCM credentials, and Android NotificationChannels.
- [ ] Token registration/revocation lifecycle tied to user authentication.
- [ ] Unified deep-link dispatcher handling foreground, background, and killed-app taps.
- [ ] Verified physical-device test matrix across iOS and Android.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/mob-push-notifications-fcm-apns.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\mob-push-notifications-fcm-apns` (Windows) or `~/.gemini/config/plugins/mob-push-notifications-fcm-apns` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/mob-push-notifications-fcm-apns/` into `.agents/skills/mob-push-notifications-fcm-apns` or `.claude/skills/mob-push-notifications-fcm-apns`.

### Repository Layout / Cấu trúc tệp
```text
mob-push-notifications-fcm-apns/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/mob-push-notifications-fcm-apns/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
