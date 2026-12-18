import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
