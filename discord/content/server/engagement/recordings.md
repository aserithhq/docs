---
description: "Record Discord voice meetings with explicit live consent controls and play back per-speaker audio securely for 7 days."
---

# Voice Recordings

Record a Discord voice meeting with live consent controls and play it back per speaker for 7 days. Only available in pilot servers for now.

## Starting & Stopping

- **Who can record:** `Manage Server`, or anyone granted the **Voice** [dashboard module](/docs/reference/permissions).
- **Where:** [`/record`](/docs/reference/commands) in Discord (supports *Everyone* or *Selected* speakers) or **Dashboard → Voice & Music → Recordings** (`/dashboard/<id>/recordings`, starts *Everyone* recordings).
- **Who is recorded:** Either *Everyone* in the voice channel (including late joiners, unless they opted out) or only the specific members you select.
- **How it stops:** Stops cleanly (preserving the tail audio) when the host or a manager clicks stop, or automatically when the time limit is reached.
- **Safety Guards:** Won't start if music is playing, too many members are in the channel, or Aserith cannot post its visible notice in the voice channel's chat. Music cannot start while a recording is active.

## Consent & Opt-Out

Nobody is recorded silently:

- Aserith posts a persistent notice with an **Opt out** button in the voice channel's text chat for the entire meeting.
- Pressing **Opt out** stops recording you immediately and deletes everything already recorded of you from that meeting.
- Turning **Include my voice** off (`/record` → Settings, or the server's Recordings page) permanently prevents Aserith from recording you in that server.

## Playback, Timelines & Downloads

- **Who can listen:** Only the recording host, server managers, and participants who took part in the meeting and did not opt out.
- **Per-Speaker Player:** Listen to every speaker side by side with **Solo** and **Mute** toggles.
- **Talk-Time Timelines:** Visualizes when each speaker talks along with total talk time. Jump between segments with **Next** / **Previous talk**, enable **Skip silence**, or use keyboard shortcuts (`Space`, arrow keys, `N`, `P`).
- **Missing Audio Markers:** Any audio gaps are marked directly on the timeline by cause (orange for network or Discord drops, red for recorder interruptions).
- **Download & Merge:** Download an individual speaker's audio track, or check two or more speakers and **Merge** them into one combined audio file (one saved merge per meeting; merging again replaces it).
- **Live Speaker View:** Shows who is actively speaking in real time to the host, managers, and recorded participants.
- **Ready Notification:** Enable *Message me when a recording is ready* to receive a Discord DM link once processing completes.

## Storage & Privacy

- Recordings, merged files, and metadata are deleted automatically **7 days** after the meeting.
- Meetings are **not transcribed**, and no meeting audio is sent to an AI provider. See [Privacy & Data Rules](/docs/privacy/overview).
