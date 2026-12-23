-- 0002_rls_policies.sql
-- تفعيل أمان مستوى الصفوف (Row Level Security - RLS)

ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mechanics ENABLE ROW LEVEL SECURITY;
ALTER TABLE tow_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- دوال مساعدة للتحقق من صلاحية المستخدم
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_mechanic_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT id FROM mechanics
    WHERE profile_id = auth.uid()
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. سياسات المدن (Cities)
-- متاحة للقراءة للجميع، والتعديل للمشرف فقط
CREATE POLICY "Cities are viewable by everyone"
  ON cities FOR SELECT
  USING (true);

CREATE POLICY "Cities can be modified by admin only"
  ON cities FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 2. سياسات الحسابات الشخصية (Profiles)
CREATE POLICY "Profiles viewable by self or admin"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR is_admin());

CREATE POLICY "Profiles updatable by self or admin"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR is_admin())
  WITH CHECK (auth.uid() = id OR is_admin());

-- 3. سياسات الميكانيكيين (Mechanics)
-- المعتمدون متاحون للعرض العام أو للمشرف، وتعديل الميكانيكي لملفه الشخصي والمشرف للكل
CREATE POLICY "Approved mechanics are viewable"
  ON mechanics FOR SELECT
  USING (status = 'approved' OR is_admin() OR profile_id = auth.uid());

CREATE POLICY "Mechanics managed by admin"
  ON mechanics FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Mechanics can update own profile"
  ON mechanics FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- 4. سياسات شركات السحب (Tow Companies)
CREATE POLICY "Tow companies viewable by admin"
  ON tow_companies FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 5. سياسات الطلبات (Requests)
-- المشرف يرى ويعدل كل الطلبات
CREATE POLICY "Admin has full access to requests"
  ON requests FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- الميكانيكي يرى فقط الطلبات المسندة إليه
CREATE POLICY "Mechanic views assigned requests"
  ON requests FOR SELECT
  TO authenticated
  USING (mechanic_id = get_mechanic_id());

-- الميكانيكي يحدّث فقط الحقول المسموحة له عند إسناد الطلب له
CREATE POLICY "Mechanic updates assigned requests"
  ON requests FOR UPDATE
  TO authenticated
  USING (mechanic_id = get_mechanic_id())
  WITH CHECK (mechanic_id = get_mechanic_id());

-- ملاحظة: وصول الزبون والسائق يتم حصراً عبر Server Actions / Route Handlers في الخادم باستخدام service_role مفحوصاً بالرمز public_token و driver_token.

-- 6. سياسات سجل الأحداث (Request Events)
CREATE POLICY "Admin views all request events"
  ON request_events FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Mechanic views events of assigned requests"
  ON request_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM requests
      WHERE requests.id = request_events.request_id
        AND requests.mechanic_id = get_mechanic_id()
    )
  );

-- 7. سياسات التقييمات (Ratings)
CREATE POLICY "Ratings viewable by admin and mechanics for their shop"
  ON ratings FOR SELECT
  USING (is_admin() OR mechanic_id = get_mechanic_id());

-- 8. سياسات الإعدادات (Settings)
CREATE POLICY "Settings viewable by authenticated users"
  ON settings FOR SELECT
  USING (true);

CREATE POLICY "Settings modifiable by admin only"
  ON settings FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
