# KultVibe design handoff

Source of truth for the rebuild. Each file in `screens/` is a static HTML render of one approved board. Open it in a browser to see it; read its markup for exact spacing, colours and copy. Assets are in `assets/`. Tokens are in `tokens.json`.

Rules for whoever builds from this:

- Build with our components and Tailwind tokens. Do not paste these HTML files into the app; they are references.
- Match layout, spacing, type sizes and colours. Copy text is final unless marked [SAMPLE], [CONFIRM], [REWARD], [PROVIDER], [YOUR PRICE] or [LEGAL TEXT].
- Sample names, numbers and images are placeholders for real data from the API.
- Videos in `assets/` are mock loops; the real app plays Mux streams.
- Mobile (390) is the primary design. Desktop (1440) is shown where the layout changes.

| File | Board | Route | Size |
| --- | --- | --- | --- |
| `screens/Main.html` | Foundation · Ink | - | 1440×2560 |
| `screens/HomeDesktop.html` | Home · desktop 1440 | / | 1440×3300 |
| `screens/HomeMobile.html` | Home · mobile 390 | / | 390×4200 |
| `screens/Waitlist.html` | A12 Waitlist modal · 3 states | modal | 1520×820 |
| `screens/NotFoundDesktop.html` | A13 404 · desktop 1440 | not-found | 1440×820 |
| `screens/NotFoundMobile.html` | A13 404 · mobile 390 | not-found | 390×844 |
| `screens/LegalDesktop.html` | A14–A15 Terms / Privacy template · desktop | /terms, /privacy (new) | 1440×1300 |
| `screens/LegalMobile.html` | A14–A15 Terms / Privacy · mobile 390 | /terms, /privacy (new) | 390×1200 |
| `screens/WatchDesktop.html` | Watch stream · desktop 1440 | /streams/[id] | 1440×1040 |
| `screens/WatchMobile.html` | Watch stream · mobile 390 | /streams/[id] | 390×844 |
| `screens/DashDesktop.html` | Dashboard home · desktop 1440 | /dashboard | 1440×1100 |
| `screens/DashMobile.html` | Dashboard home · mobile 390 | /dashboard | 390×844 |
| `screens/Palette.html` | Palette directions · A approved | - | 1440×1180 |
| `screens/CompeteDesktop.html` | A3 Compete hub · desktop 1440 | /compete | 1440×1900 |
| `screens/CompeteMobile.html` | A3 Compete hub · mobile 390 | /compete | 390×1500 |
| `screens/TourneyDesktop.html` | A4 Tournament detail · desktop 1440 | /compete/[id] | 1440×1800 |
| `screens/TourneyMobile.html` | A4 Tournament detail · mobile 390 | /compete/[id] | 390×1560 |
| `screens/StreamsDesktop.html` | A5 Streams · desktop 1440 | /streams | 1440×1720 |
| `screens/StreamsMobile.html` | A5 Streams · mobile 390 | /streams | 390×1180 |
| `screens/LeaderDesktop.html` | A7 Leaderboards · desktop 1440 | /leaderboards | 1440×1700 |
| `screens/LeaderMobile.html` | A7 Leaderboards · mobile 390 | /leaderboards | 390×1180 |
| `screens/ProfileDesktop.html` | A10 Player profile · desktop 1440 | /players/[handle] | 1440×1500 |
| `screens/ProfileMobile.html` | A10 Player profile · mobile 390 | /players/[handle] | 390×1120 |
| `screens/BrandsDesktop.html` | A11 Brands (new) · desktop 1440 | /brands | 1440×2260 |
| `screens/BrandsMobile.html` | A11 Brands (new) · mobile 390 | /brands | 390×1960 |
| `screens/DiscoverDesktop.html` | A2 Discover · desktop 1440 | /discover | 1440×2150 |
| `screens/DiscoverMobile.html` | A2 Discover · mobile 390 | /discover | 390×1640 |
| `screens/CreatorsDesktop.html` | A8 Creators · desktop 1440 | /creators | 1440×1500 |
| `screens/CreatorsMobile.html` | A8 Creators · mobile 390 | /creators | 390×1700 |
| `screens/CommunityDesktop.html` | A9 Community · desktop 1440 | /community | 1440×1600 |
| `screens/CommunityMobile.html` | A9 Community · mobile 390 | /community | 390×1300 |
| `screens/AuthRegister.html` | B1 Register | /register | 390×844 |
| `screens/AuthLogin.html` | B2 Log in | /login | 390×844 |
| `screens/AuthOtp.html` | B3 Verify code | /verify (new) | 390×844 |
| `screens/AuthForgot.html` | B4 Forgot password | /forgot-password (new) | 390×844 |
| `screens/AuthReset.html` | B5 Reset password | /reset-password (new) | 390×844 |
| `screens/OnbType.html` | B6 Onboarding · account type | /onboarding (new) | 390×844 |
| `screens/OnbProfile.html` | B7 Onboarding · handle and games | /onboarding (new) | 390×844 |
| `screens/OnbReady.html` | B8 Onboarding · welcome | /onboarding (new) | 390×844 |
| `screens/AuthDesktop.html` | B1–B5 Auth layout · desktop 1440 (same form, split screen) | auth layout | 1440×900 |
| `screens/C2Tourneys.html` | C2 My tournaments | see title | 390×844 |
| `screens/C3MatchRoom.html` | C3 Match room | see title | 390×844 |
| `screens/C4Rank.html` | C4 Rank | see title | 390×1100 |
| `screens/C5Achieve.html` | C5 Achievements | see title | 390×844 |
| `screens/C6Notifs.html` | C6 Notifications | see title | 390×844 |
| `screens/C7Settings.html` | C7 Settings | see title | 390×844 |
| `screens/C8Referrals.html` | C8 Referrals | see title | 390×844 |
| `screens/C9Team.html` | C9 Team | see title | 390×844 |
| `screens/C10Wallet.html` | C10 Wallet | see title | 390×844 |
| `screens/C11BuyCredits.html` | C11 Buy credits | see title | 390×844 |
| `screens/C12Withdraw.html` | C12 Withdraw | see title | 390×844 |
| `screens/C13Identity.html` | C13 Identity check | see title | 390×844 |
| `screens/C14RegisterPay.html` | C14 Register and pay | see title | 390×844 |
| `screens/D1GoLive.html` | D1 Go live · desktop 1440 | see title | 1440×1000 |
| `screens/D2Vods.html` | D2 Videos | see title | 390×844 |
| `screens/D3Analytics.html` | D3 Stream analytics | see title | 390×1000 |
| `screens/D4GiftsHub.html` | D4 Gifts hub | see title | 390×844 |
| `screens/D5SendGift.html` | D5 Send gift | see title | 390×844 |
| `screens/D6GiftBoard.html` | D6 Gift leaderboard | see title | 390×844 |
| `screens/D7Overlay.html` | D7 Gift alert and Kult Queen | see title | 390×844 |
| `screens/D8Battle.html` | D8 Gift battle | see title | 390×844 |
| `screens/D9Chat.html` | D9 Live chat and moderation | see title | 390×844 |
| `screens/D10Subscribe.html` | D10 Subscribe | see title | 390×844 |
| `screens/E1CreatorHub.html` | E1 Creator hub | see title | 390×844 |
| `screens/E2Deals.html` | E2 Brand deals | see title | 390×1060 |
| `screens/E3DealDetail.html` | E3 Deal detail and apply | see title | 390×844 |
| `screens/E4MyDeals.html` | E4 My deals | see title | 390×844 |
| `screens/E5MediaKit.html` | E5 Media kit | see title | 390×844 |
| `screens/E6Collabs.html` | E6 Collabs inbox | see title | 390×844 |
| `screens/E7CreatorStats.html` | E7 Creator analytics | see title | 390×844 |
| `screens/E8Upgrade.html` | E8 Become a creator | see title | 390×844 |
| `screens/F1BrandVerify.html` | F1 Brand signup and verification | see title | 1440×900 |
| `screens/F3PostDeal.html` | F3 Post a deal | see title | 1440×900 |
| `screens/F5FundEscrow.html` | F5 Fund escrow | see title | 1440×900 |
| `screens/F7BrandSettings.html` | F7 Brand settings | see title | 1440×900 |
| `screens/F2BrandHome.html` | F2 Brand dashboard | see title | 1440×900 |
| `screens/F4Applications.html` | F4 Applications review | see title | 1440×900 |
| `screens/F6DiscoverCreators.html` | F6 Discover creators | see title | 1440×900 |
| `screens/G1CreateOrg.html` | G1 Create organisation | see title | 1440×900 |
| `screens/G2OrgHome.html` | G2 Organisation home | see title | 1440×900 |
| `screens/G3Roster.html` | G3 Roster | see title | 1440×900 |
| `screens/G4CreateTourney.html` | G4 Create tournament wizard | see title | 1440×900 |
| `screens/G5ManageTourney.html` | G5 Manage tournament | see title | 1440×900 |
| `screens/G6OrgDisputes.html` | G6 Organisation disputes | see title | 1440×900 |
| `screens/G7OrgAnalytics.html` | G7 Organisation analytics | see title | 1440×900 |
| `screens/G8OrgSettings.html` | G8 Organisation settings | see title | 1440×900 |
| `screens/H1RefQueue.html` | H1–H2 Referee queue with SLA | see title | 1440×900 |
| `screens/H3RefDetail.html` | H3 Dispute detail and ruling | see title | 1440×900 |
| `screens/H4RefHistory.html` | H4 Ruling history | see title | 1440×900 |
| `screens/I1AdminHome.html` | I1 Admin dashboard | see title | 1440×900 |
| `screens/I2Users.html` | I2 Users | see title | 1440×900 |
| `screens/I3Transactions.html` | I3 Transactions | see title | 1440×900 |
| `screens/I4AdminDisputes.html` | I4 All disputes | see title | 1440×900 |
| `screens/I5AdminAnalytics.html` | I5 Analytics | see title | 1440×900 |
| `screens/I6AdminSettings.html` | I6 Settings and feature flags | see title | 1440×900 |
| `screens/I7Moderation.html` | I7 Moderation queue | see title | 1440×900 |
| `screens/I8BrandChecks.html` | I8 Brand verification queue | see title | 1440×900 |
| `screens/I9Withdrawals.html` | I9 Withdrawal review | see title | 1440×900 |
| `screens/J1ErrorMaint.html` | J1 Error and maintenance | see title | 1440×900 |
| `screens/J2Offline.html` | J2 Offline and loading skeleton | see title | 390×844 |
| `screens/J5Cookies.html` | J5 Cookie consent | see title | 390×844 |
| `screens/J10ShareCards.html` | J10 Share and OG cards (1200×630) | see title | 1200×1300 |
| `screens/J3Empty.html` | J3 Empty states | see title | 1440×620 |
| `screens/J4Toasts.html` | J4 Toasts, modals, confirmations | see title | 1440×620 |
| `screens/J6EmailWaitlist.html` | J6 Email · waitlist confirmation | see title | 800×1000 |
| `screens/J7EmailOtp.html` | J7 Email · one-time code | see title | 800×1000 |
| `screens/J8EmailReceipt.html` | J8 Email · receipt and payout | see title | 800×1000 |
| `screens/J9EmailMatch.html` | J9 Email · match and dispute notice | see title | 800×1000 |
| `screens/K1ClipsStudio.html` | K1 Clips studio (AI-01) | see title | 1440×1100 |
| `screens/K2ClipEditor.html` | K2 Clip review and post (AI-01/02) | see title | 390×844 |
| `screens/K3WhatsAppSettings.html` | K3 WhatsApp opt-in (AI-03) | see title | 390×844 |
| `screens/K4WhatsAppAlerts.html` | K4 WhatsApp alerts and check-in (AI-03) | see title | 390×844 |
| `screens/K5WhatsAppWithdraw.html` | K5 WhatsApp money action with app handoff (AI-04) | see title | 390×844 |
| `screens/K6RefereeAI.html` | K6 Referee assistant (AI-05) | see title | 1440×900 |
| `screens/K7AutoMod.html` | K7 Moderation assistant (AI-06) | see title | 390×844 |
| `screens/K8CampaignAgent.html` | K8 Brand campaign agent (AI-07) | see title | 1440×900 |
| `screens/K9CampaignReport.html` | K9 Campaign report (AI-07) | see title | 1440×900 |
| `screens/K10Limits.html` | K10 Spend limits and take a break (ENG-04/05) | see title | 390×844 |
| `screens/K11Season.html` | K11 Season free track (ENG-01) | see title | 390×844 |
| `screens/K12CityRivalry.html` | K12 City rivalry and squads (ENG-02/03) | see title | 390×844 |
| `screens/K13AdminAI.html` | K13 Admin AI usage and kill switches (AI-08) | see title | 1440×900 |
| `screens/L1LiveFeed.html` | L1 Live feed · swipe up/down (works: scroll it) | see title | 390×844 |
| `screens/L2DashSwipe.html` | L2 Dashboard · live stories + swipe cards | see title | 390×844 |
| `screens/L3WalletSwipe.html` | L3 Wallet · swipe cards + slide to withdraw | see title | 390×844 |
| `screens/L4NotifSwipe.html` | L4 Notifications · swipe left for actions | see title | 390×844 |
| `screens/L5ClipDeck.html` | L5 Clip review · swipe deck | see title | 390×844 |
| `screens/L6GiftCombo.html` | L6 Gift sheet · drag sheet, hold to combo | see title | 390×844 |
| `screens/L7Gestures.html` | L7 Gesture system | see title | 1440×640 |
| `screens/M1GoLive.html` | M1 Go live · camera, screen, console or OBS | /dashboard/stream (go-live sheet) | 390×844 |
| `screens/M2LiveGuests.html` | M2 Live with guests · host + 2 (viewer view) | /streams/[id] | 390×844 |
| `screens/M3RequestJoin.html` | M3 Request to join · viewer sheet | /streams/[id] (sheet) | 390×844 |
| `screens/M4HostControls.html` | M4 Host · requests and guest controls | /dashboard/stream (live, sheet) | 390×844 |
| `screens/M5GuestBattle.html` | M5 Four on screen · team battle, AI-hidden tile | /streams/[id] | 390×844 |
| `screens/M6Founding.html` | M6 Founding Member welcome | /onboarding (Founding step) | 390×844 |
| `screens/M7ConsoleMode.html` | M7 Console mode · phone pointed at the TV | /dashboard/stream (console) | 390×844 |
| `screens/M8WatchGuestsDesktop.html` | M8 Watch with guests · desktop 1440 | /streams/[id] | 1440×780 |
