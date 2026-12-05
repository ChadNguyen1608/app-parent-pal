-- expect: OWN-06
-- Lỗi: Guardian bị gỡ nhưng yêu cầu chuyển Owner cho họ vẫn còn chờ.
drop trigger members_owner_transfer on app.members;
