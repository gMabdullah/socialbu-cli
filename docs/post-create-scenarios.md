# SocialBu Post Create – Scenarios & Use Cases

This document explains what actually happens when you run `socialbu post create`, including media upload and the different requirements per social network (from the SocialBu OpenAPI spec).

---

## 1. High-level flow

```mermaid
flowchart TB
  subgraph optional [Optional: if post has media]
    A[1. POST /upload_media with name + mime_type]
    B[2. PUT file to signed_url]
    C[3. GET /upload_media/status with key]
    D[Get upload_token]
  end
  subgraph create [Create post]
    E[4. POST /posts with body]
  end
  A --> B --> C --> D --> E
  D -.->|upload_token in existing_attachments| E
```

- **Text-only post:** You only do step 4 (POST /posts) with `accounts`, `publish_at`, and optional `content`, `draft`, etc.
- **Post with media:** You do steps 1–3 first to get an `upload_token`, then in step 4 you put that token in `existing_attachments`.

The API does **not** accept raw file uploads in the create-post request. All media goes through the 3-step upload flow; then you reference it by `upload_token`.

---

## 2. Common (generic) fields – all platforms

Every post create uses **GenericPostRequest** (shared by all platforms):

| Field | Required | Description |
|-------|----------|-------------|
| **accounts** | Yes | Array of account IDs (integers). Which connected social accounts to post to. |
| **publish_at** | Yes | When to publish. Format: `Y-m-d H:i:s` in **UTC** (e.g. `2025-04-14 15:30:00`). |
| **content** | No | Post text/caption. |
| **draft** | No | If `true`, save as draft instead of scheduling. |
| **team_id** | No | Team ID if posting from a team context. |
| **queue_ids** | No | Add the post to these queue IDs. |
| **existing_attachments** | No | Array of `{ upload_token: "..." }`. Each token comes from step 3 of the media upload flow. |
| **postback_url** | No | URL for webhook: API sends POST with `post_id`, `account_id`, `status` (created, published, failed). |

So in the CLI:

- User must always provide (or be prompted for): **accounts**, **publish_at** (or “now”).
- Optional: content, draft, team_id, queue_ids, postback_url.
- If there’s media: user (or CLI) runs the 3-step upload first, then passes the resulting token(s) in `existing_attachments`.

---

## 3. Media upload flow (for any post with images/video/docs)

Used for **all** platforms when the post has attachments. Same flow everywhere.

### Step 1: Get a signed URL

- **Request:** `POST /upload_media`
- **Body:** `{ "name": "image.png", "mime_type": "image/png" }` (or e.g. `video/mp4`, `application/pdf`).
- **Response:** `signed_url`, `key`, `secure_key`, `url`, `name`, `mime_type`.

### Step 2: Upload the file to storage

- **Request:** `PUT <signed_url>` with the **actual file** as body.
- **Headers (required):**
  - `Content-Type`: same as `mime_type` (e.g. `image/png`, `video/mp4`).
  - `Content-Length`: file size in bytes.
  - `x-amz-acl`: `private`.

The CLI would read the local file, set these headers, and send the body to `signed_url`.

### Step 3: Get upload token

- **Request:** `GET /upload_media/status?key=<key>` (the `key` from step 1).
- **Response:** `success`, `message`, `upload_token` (nullable).
- When `success` is true, use `upload_token` in **existing_attachments** when creating the post.

### In the CLI

- **Option A:** User runs something like `socialbu media upload ./photo.png` → CLI does 1–3 and prints or stores the `upload_token`, then user passes it to `post create --attachment <token>` (or multiple).
- **Option B:** User runs `socialbu post create --content "Hello" --media ./photo.png` → CLI internally runs 1–3 for each file, then calls POST /posts with the tokens in `existing_attachments`.

So “using media” in the CLI always means: run this 3-step flow (either explicitly or under the hood), then pass `upload_token`(s) into post create.

---

## 4. Platform-specific options (what each network needs)

The API accepts one body per post; the schema depends on **which account(s)** you’re posting to (Facebook vs Instagram vs LinkedIn etc.). Each platform schema extends the generic one with an **options** object. Below is what each platform adds or requires.

---

### 4.1 Facebook (FacebookPostRequest)

- **options** (all optional):
  - **comment** – First comment.
  - **post_as_story** – Post as story (only if post has media).
  - **post_as_reel** – Post as reel (video only).
  - **video_title** – Title for video.
  - **media_alt_text** – Array of strings (one per media item).
  - **thumbnail** – Object (key, url, secureKey, etc. from upload) for video thumbnail.

**CLI use case:** Text post, image post, video post, story, reel; optional first comment and alt text.

---

### 4.2 Instagram (InstagramPostRequest)

- **options** (all optional):
  - **post_as_story** – Story (requires media).
  - **share_reel_to_feed** – Share reel to feed (when posting a reel/video).
  - **comment** – First comment.
  - **media_alt_text** – Array of strings.
  - **thumbnail** – Video thumbnail (same shape as Facebook).

**CLI use case:** Feed post, story, reel; optional first comment and alt text.

---

### 4.3 X / Twitter (XPostRequest)

- **options** (all optional):
  - **media_alt_text** – Array of strings.
  - **threaded_replies** – Array of objects: each has **tweet** (text) and **media** (array of media objects with key, url, secureKey, etc. from upload). So you can create a thread with multiple tweets and media.

**CLI use case:** Single tweet, thread with replies; alt text for media.

---

### 4.4 Threads (ThreadsPostRequest)

- **options** (all optional):
  - **reply_control** – Who can reply: `everyone` | `accounts_you_follow` | `mentioned_only`.

**CLI use case:** Simple post + reply audience.

---

### 4.5 LinkedIn (LinkedinPostRequest)

- **options:**
  - **document_title** – **Required** when the post has PDF, PPT, or Doc attachment. Optional otherwise.
  - **link** – Link for the post.
  - **trim_link_from_content** – Trim link from body text.
  - **customize_link** – Use custom link metadata.
  - **link_description** / **link_title** – When customize_link is true.
  - **media_alt_text** – Array of strings.
  - **thumbnail** – Video thumbnail (same shape).
  - **comment** – First comment.

**CLI use case:** Text, link, or document post; if document → must collect `document_title`. Optional link customization and first comment.

---

### 4.6 Reddit (RedditPostRequest)

- **options:**
  - **title** – **Required.** Title of the post.
  - **is_spoiler** – Mark as spoiler.
  - **is_nsfw** – Mark as NSFW.
  - **flair_id** – From account’s extra_data.
  - **comment** – First comment.

**CLI use case:** Every Reddit post needs a title; optional spoiler/NSFW/flair/comment.

---

### 4.7 Mastodon (MastodonPostRequest)

- **options** (all optional):
  - **mark_sensitive** – Mark status and media as sensitive.
  - **spoiler** – Warning text before the content.
  - **media_alt_text** – Array of strings.

**CLI use case:** Optional content warning (spoiler) and sensitivity.

---

### 4.8 Pinterest (PinterestPostRequest)

- **options:**
  - **board_name** – **Required.** Board to pin to.
  - **thumbnail** – **Required** for video pins (thumbnail image from upload).
  - **pin_title** – Title on the board.
  - **media_alt_text** – Array of strings.
  - **pin_link** – Target URL for the pin.

**CLI use case:** Every Pinterest post needs a board; video needs a separate thumbnail upload and reference.

---

### 4.9 Google Business Profile (GoogleBusinessProfilePostRequest)

- **options** (all optional):
  - **topic_type** – `EVENT` or `OFFER` (default is standard).
  - **event_title** – Required when topic_type is EVENT or OFFER.
  - **event_start** / **event_end** – Date-time (Y-m-d H:i:s), required for EVENT/OFFER.
  - **offer_coupon**, **offer_link**, **offer_terms** – For offers.
  - **call_to_action** – e.g. BOOK, ORDER, SHOP, LEARN_MORE, SIGN_UP, CALL.
  - **call_to_action_url** – URL for the CTA button.
  - **save_media_to_gallery** – Save media to gallery.

**CLI use case:** Standard post, event post, or offer post; if event/offer, collect event_title and times (or offer details).

---

### 4.10 YouTube (YoutubePostRequest)

- **options** (all optional):
  - **video_title** – Title of the video.
  - **video_tags** – Comma-separated tags.
  - **category_id** – From account extra_data.
  - **privacy_status** – public, private, unlisted.
  - **post_as_short** – YouTube Shorts.
  - **made_for_kids** – Boolean.
  - **thumbnail** – Video thumbnail (same upload object shape).

**CLI use case:** Video post with title, privacy, tags; optional Shorts and thumbnail.

---

### 4.11 TikTok (TiktokPostRequest)

- **options:**
  - **privacy_status** – **Required.** e.g. `PUBLIC_TO_EVERYONE` (from account’s extra_data.creator_info.privacy_level_options).
  - **title** – Post title.
  - **allow_stitch**, **allow_duet**, **allow_comment** – Booleans.
  - **disclose_content**, **branded_content**, **own_brand** – Booleans.
  - **auto_add_music** – Boolean.
  - **thumbnail** – Video thumbnail.

**CLI use case:** Every TikTok post must have privacy_status (CLI can list allowed values from account if needed); rest optional.

---

### 4.12 Bluesky (BlueskyPostRequest)

- **options** (all optional):
  - **media_alt_text** – Array of strings.

**CLI use case:** Simple post; optional alt text for media.

---

## 5. Summary table – required extra fields per platform

| Platform | Required beyond generic | Notes |
|----------|-------------------------|--------|
| Facebook | — | All optional. |
| Instagram | — | All optional. |
| X | — | All optional. |
| Threads | — | All optional. |
| LinkedIn | **document_title** (when post has PDF/PPT/Doc) | Conditionally required. |
| Reddit | **title** | Every post. |
| Mastodon | — | All optional. |
| Pinterest | **board_name**; **thumbnail** for video | Video = pin + thumbnail. |
| Google Business | **event_title**, **event_start**, **event_end** (when topic_type EVENT/OFFER) | For events/offers. |
| YouTube | — | All optional. |
| TikTok | **privacy_status** | From account options. |
| Bluesky | — | All optional. |

---

## 6. Example CLI scenarios (what “actually happens”)

### Scenario A: Text-only post to one account

1. User: `socialbu post create --accounts 123 --publish-at "2025-04-14 15:30:00" --content "Hello world"`.
2. CLI: Validates accounts and datetime, then `POST /posts` with body:  
   `{ accounts: [123], publish_at: "2025-04-14 15:30:00", content: "Hello world" }`.
3. API creates the post (schema chosen by account type). No media flow.

---

### Scenario B: Post with one image (e.g. Instagram)

1. User: `socialbu post create --accounts 456 --publish-at "2025-04-14 16:00:00" --content "Check this" --media ./photo.png`.
2. CLI:
   - **Step 1:** `POST /upload_media` with `{ name: "photo.png", mime_type: "image/png" }` → get `signed_url`, `key`.
   - **Step 2:** `PUT signed_url` with file body and correct headers.
   - **Step 3:** `GET /upload_media/status?key=...` → get `upload_token`.
   - **Step 4:** `POST /posts` with `accounts: [456]`, `publish_at`, `content`, `existing_attachments: [{ upload_token: "..." }]`.
3. API creates the post with that image attached. If account is Instagram, user could add `--first-comment "..."` or `--post-as-story` (maps to options).

---

### Scenario C: Reddit post (title required)

1. User: `socialbu post create --accounts 789 --publish-at "2025-04-14 17:00:00" --content "Body text" --title "My Reddit title"` (and optionally `--is-nsfw`, `--flair-id`, etc.).
2. CLI: Builds body with generic fields plus `options: { title: "My Reddit title", ... }`.
3. API creates the Reddit post. Reddit schema is used because account 789 is Reddit.

---

### Scenario D: TikTok post (privacy required)

1. User: `socialbu post create --accounts 101 --publish-at "2025-04-14 18:00:00" --content "..." --media ./video.mp4 --privacy-status PUBLIC_TO_EVERYONE`.
2. CLI: Runs media upload (3 steps) for video, then POST /posts with `options: { privacy_status: "PUBLIC_TO_EVERYONE" }` and the upload_token in existing_attachments.
3. API creates the TikTok video post.

---

### Scenario E: Pinterest pin (board required; video needs thumbnail)

1. User: `socialbu post create --accounts 202 --publish-at "2025-04-14 19:00:00" --content "..." --media ./video.mp4 --board-name "My Board" --thumbnail ./thumb.png`.
2. CLI:
   - Upload video → upload_token_1.
   - Upload thumbnail image → upload_token_2.
   - POST /posts with `existing_attachments: [{ upload_token: upload_token_1 }]` and `options: { board_name: "My Board", thumbnail: { ... from upload_token_2 response } }`.
3. API creates the Pinterest video pin with thumbnail.

---

### Scenario F: LinkedIn document (document_title when PDF/PPT/Doc)

1. User: `socialbu post create --accounts 303 --publish-at "2025-04-14 20:00:00" --content "See the deck" --media ./deck.pdf --document-title "Q2 Results"`.
2. CLI: Uploads PDF, gets token; POST /posts with `existing_attachments` and `options: { document_title: "Q2 Results" }`.
3. API creates the LinkedIn document post. Without document_title for a document type, API would reject (per schema).

---

## 7. How the CLI can handle “which platform” and options

- **Account-driven:** The API infers schema from the account type. So the CLI can:
  - **Option 1:** Ask only for generic fields + a generic “options” bag (e.g. `--opt title=... --opt board_name=...`) and send what’s provided.
  - **Option 2:** For each known platform, define explicit flags (e.g. `--title` for Reddit, `--board-name` for Pinterest, `--privacy-status` for TikTok, `--document-title` for LinkedIn). When user passes `--accounts 789`, CLI can fetch account type (from GET /accounts) and show/validate only the options that apply (e.g. require `--title` for Reddit, `--privacy-status` for TikTok).

So “what actually happens” for media is: **always the 3-step upload → upload_token → existing_attachments**; for platform-specific behavior it’s **sending the right options object** (and required fields) per account type, which this document and the OpenAPI schemas fully define.
