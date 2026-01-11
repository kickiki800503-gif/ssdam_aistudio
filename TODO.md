# Sseudam Development Checklist

## 0. 회원가입 (Sign Up) [COMPLETED]
- [x] **Intro Screen**: Start button, Login link.
- [x] **Dog Registration (Step 1)**:
  - [x] Guidance message.
  - [x] Input fields based on "Menu 7 - Dog Info":
    - [x] Photo upload: **Cute Default Image**.
    - [x] Name (Required).
    - [x] Breed (Required): **2-Phase Selection (Popular Grid -> All List)**.
    - [x] Gender (Required).
    - [x] Birthdate (Required):
      - [x] Exact: **Custom Bottom Sheet Picker**.
      - [x] Estimated: Age input + Celebration Date picker.
    - [x] Weight (Optional).
    - [x] Registration Number (Optional).
    - [x] Allergy info (Optional).
    - [x] Neutered status.
    - [x] Personality tags: **Implemented MBTI-style Grouping**.
  - [x] Support adding multiple dogs.
  - [x] **Removed Nose Print** from Signup flow.
- [x] **Owner Registration (Step 2)**:
  - [x] ID (with Duplicate Check).
  - [x] Password.
  - [x] Nickname (Auto-recommendation + Duplicate Check).
  - [x] Social Login placeholders (Kakao/Naver).
  - [x] Real Name Authentication placeholder.

## 1. 오늘의 쓰담 (Today's Sseudam) [PENDING]
- [ ] **Top Section (Dashboard)**:
  - [ ] Challenge visualization (Meal, Walk, Poop, Snack).
  - [ ] Meal goal setting based on Breed/Age/Weight (Public Data API mock).
  - [ ] Comparative visualization (vs other similar dogs).
- [ ] **Middle Section (Action Logging)**:
  - [ ] Logging Buttons (Feed, Snack, Walk, Poop, Bath, Grooming, Play, Travel, Vet).
  - [ ] Photo/Video attachment (max 10, video limit).
  - [ ] Notification options (Family: Checked, Friends: Unchecked).
  - [ ] Rewards/Animations on log.
  - [ ] Specific Input Forms:
    - [ ] Feed/Snack: Amount, Type.
    - [ ] Walk: Time, GPS Map (Mock).
    - [ ] Poop: Type, Status.
    - [ ] Bath/Grooming: Time, Rating, Next Schedule (Notification logic).
    - [ ] Vet: Type (Vaccine linked to health info).
  - [ ] "Log for Past Date" logic for Special Care.
- [ ] **Bottom Section (Daily Feed)**:
  - [ ] Daily log list.
  - [ ] Emoji reactions (Great job, Thanks, Love) with popup.
  - [ ] Medal acquisition logic upon challenge completion.

## 2. 쓰담 기록 (Sseudam History) [PENDING]
- [ ] **My Dog Tab**:
  - [ ] Visualization vs Others (Stats).
  - [ ] Calendar View (Dots for activities, Medals).
  - [ ] List/Graph View by Category.
- [ ] **Sseudam Members Tab**:
  - [ ] Medal Ranking (1-3 Podium, Top 100).
  - [ ] My Dog's Rank visualization.
  - [ ] Filtering (Period, Region, etc.).

## 3. 친구 생활 (Friends Life) [PENDING]
- [ ] **Feed View**: Card style (Photo + Text).
- [ ] **Tabs**:
  - [ ] My Friends (Mutual).
  - [ ] Follows.
  - [ ] All.
- [ ] **My Dog's Life Tab**:
  - [ ] Filter by Author (Me, Family).
  - [ ] Write Post (Floating Button).
- [ ] **Recommendation Tab**:
  - [ ] Matching logic (Mock).
- [ ] **Find Neighbors**:
  - [ ] Map view of users.

## 4. 동네 모임 (Local Clubs) [PENDING]
- [ ] **My Clubs**: List of joined clubs.
- [ ] **Local Clubs**: Search/Filter list.
- [ ] **Create Club**: Form (Name, Intro, Image, Tags).
- [ ] **Club Management**: Admin features (Accept, Kick, Block).

## 5. 동네 가게 (Local Shops) [PENDING]
- [ ] **Affiliate Shops**:
  - [ ] Map view (Pins by type).
  - [ ] List view (Discounts emphasized).
- [ ] **Dog-friendly Shops**:
  - [ ] Map view.
  - [ ] "Request Affiliate" button.

## 6. 동네 소식 (Local News) [PENDING]
- [ ] **Magazine View**: Image based with clickable areas (Image map).
- [ ] **Archive**: Thumbnail list of past news.

## 7. 내 정보 (My Info) [PENDING]
- [ ] **Dog Info Tab**:
  - [ ] Display/Edit Basic Info.
  - [ ] Display Points/Affection Score.
  - [ ] "Favorite Things" management (linked to logging).
  - [ ] Health Management (Vaccination history, Forbidden food).
  - [ ] Delete Dog logic.
- [ ] **Owner Info Tab**:
  - [ ] Basic Info.
  - [ ] Notification Box.
  - [ ] Points History.
  - [ ] Notification Settings.
  - [ ] Family Management (Invite via Kakao).
  - [ ] Withdrawal logic.

## Common & Admin [PENDING]
- [ ] **Logo**: Customizable by Admin.
- [ ] **Swipe Navigation** between 7 menus.
- [ ] **Admin Page**: User/Dog management, Stats, Config.
