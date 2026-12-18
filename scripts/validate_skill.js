#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "081",
  "slug": "mob-push-notifications-fcm-apns",
  "title": "Reliable Push Notifications via FCM and APNs with Deep-Link Routing",
  "description": "Implements end-to-end push notifications across APNs and FCM with token lifecycle management, rich payloads, silent background updates, and deep-link routing.",
  "category": "Mobile, Desktop & Extensions",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Platform Credentials",
      "detail": "APNs Auth Key (.p8, Key ID, Team ID) and Firebase Service Account JSON."
    },
    {
      "field": "Notification Categories",
      "detail": "Transactional alerts, marketing, silent data sync, and actionable buttons."
    },
    {
      "field": "Android Channel Matrix",
      "detail": "Required Android NotificationChannels with importance levels and sound rules."
    },
    {
      "field": "Deep-Link Targets",
      "detail": "Mapping of notification payload type/id fields to app routes."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Configure APNs and FCM Project Credentials",
      "actions": [
        "Enable Push Notifications and Background Modes (Remote notifications) in Xcode capabilities.",
        "Upload the .p8 APNs key to Firebase Console and configure google-services.json / GoogleService-Info.plist."
      ]
    },
    {
      "stepTitle": "Implement Token Lifecycle and Permission Flow",
      "actions": [
        "Request POST_NOTIFICATIONS on Android 13+ and UNUserNotificationCenter authorization on iOS.",
        "Upsert device token + platform + app_version to backend on refresh and delete binding on user sign-out."
      ]
    },
    {
      "stepTitle": "Configure Android Channels and iOS Extensions",
      "actions": [
        "Create NotificationChannels at app startup on Android 8+ with explicit importance and grouping.",
        "Add a NotificationServiceExtension on iOS if rich media attachments or payload decryption are required."
      ]
    },
    {
      "stepTitle": "Handle Foreground, Background, and Cold-Start Taps",
      "actions": [
        "Implement foreground presentation handlers (in-app banner or system alert).",
        "Queue cold-start notification intents until auth hydration and navigation graph mount complete."
      ]
    },
    {
      "stepTitle": "Validate Delivery and Deep-Link Routing",
      "actions": [
        "Test killed-state, background, and foreground delivery on physical iOS and Android devices.",
        "Verify invalid/unregistered token cleanup (UNREGISTERED / BadDeviceToken) on the backend."
      ]
    }
  ],
  "rules": [
    "APNs and FCM payload limit is 4,096 bytes; keep payloads compact and fetch full details in-app.",
    "Always include mutable-content: 1 on iOS when using NotificationServiceExtension.",
    "Android 12+ requires PendingIntent.FLAG_IMMUTABLE and trampoline-free direct Activity launches."
  ],
  "pitfalls": [
    "Dropping deep-link navigation on cold start because the router is not yet mounted when the tap event fires.",
    "Leaving device tokens bound to a previous user account after logout, causing cross-account notification leaks.",
    "Using high-priority silent pushes excessively, causing iOS/Android OS throttling."
  ],
  "checklist": [
    "Configured APNs .p8 key, FCM credentials, and Android NotificationChannels.",
    "Token registration/revocation lifecycle tied to user authentication.",
    "Unified deep-link dispatcher handling foreground, background, and killed-app taps.",
    "Verified physical-device test matrix across iOS and Android."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
