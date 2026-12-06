# Susu Circle — Collections & Relationships Diagram

This diagram shows how the four MongoDB collections (`users`, `groups`, `members`, `contributions`) link together using Mongoose `ObjectId` references (`ref`) and `populate()`.

```mermaid
erDiagram
  USER {
    ObjectId _id PK
    string name
    string email
    string passwordHash
  }

  GROUP {
    ObjectId _id PK
    ObjectId ownerId FK "ref: User"
    string name
    number amount
    string frequency
    string startDate
  }

  MEMBER {
    ObjectId _id PK
    ObjectId groupId FK "ref: Group"
    ObjectId userId FK "ref: User (optional)"
    string name
    boolean paid
  }

  CONTRIBUTION {
    ObjectId _id PK
    ObjectId groupId FK "ref: Group"
    ObjectId memberId FK "ref: Member"
    string memberName
    number amount
    string date
  }

  USER ||--o{ GROUP : "owns (ownerId)"
  USER ||--o{ MEMBER : "linked account (userId)"
  GROUP ||--o{ MEMBER : "has members (groupId, virtual memberCount)"
  GROUP ||--o{ CONTRIBUTION : "receives (groupId)"
  MEMBER ||--o{ CONTRIBUTION : "pays (memberId)"
```

## Every `populate()` in `susu-circle-api`

1. **`GET /groups` & `GET /groups/mine`** (`controllers/groupsController.js`)
   - `.populate('ownerId', 'name email')` — replaces the `ownerId` ObjectId with the owner's `name` and `email` from `User`. Explicitly selects only safe fields so `passwordHash` is never returned.
   - `.populate('memberCount')` — uses the virtual on `Group` (`ref: 'Member'`, `localField: '_id'`, `foreignField: 'groupId'`, `count: true`) to return the number of members in each group.
2. **`GET /groups/:id` & `POST /groups`** (`middleware/findGroup.js`, `controllers/groupsController.js`)
   - `.populate('ownerId', 'name email').populate('memberCount')` — attaches owner email/name and member count to single-group responses.
3. **`GET /groups/:id/contributions`** (`controllers/groupsController.js`)
   - `.populate('memberId', 'name paid')` — replaces `memberId` with the paying member's `name` and `paid` status from `Member`, while the server sums all `amount` values into `totalSaved`.
4. **`GET /members` & `POST /members`** (`controllers/membersController.js`)
   - `.populate('userId', 'name email')` — populates the optional linked `User` account without exposing `passwordHash`.
5. **`GET /contributions` & `POST /contributions`** (`controllers/contributionsController.js`)
   - `.populate('memberId', 'name paid')` — populates the paying member's name and paid state on contribution records.
