-- 0003_triggers.sql
-- مشغلات التحديث التلقائي واحتساب التقييمات

-- 1. دالة تحديث حقل updated_at تلقائياً
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cities_updated_at
  BEFORE UPDATE ON cities
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_mechanics_updated_at
  BEFORE UPDATE ON mechanics
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_tow_companies_updated_at
  BEFORE UPDATE ON tow_companies
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_requests_updated_at
  BEFORE UPDATE ON requests
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_settings_updated_at
  BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 2. مشغل إعادة احتساب متوسط التقييمات للميكانيكي تلقائياً
CREATE OR REPLACE FUNCTION recalculate_mechanic_rating()
RETURNS TRIGGER AS $$
DECLARE
  target_mechanic_id UUID;
  new_count INT;
  new_avg NUMERIC;
BEGIN
  IF TG_OP = 'DELETE' THEN
    target_mechanic_id := OLD.mechanic_id;
  ELSE
    target_mechanic_id := NEW.mechanic_id;
  END IF;

  SELECT COUNT(*), COALESCE(ROUND(AVG(score), 2), 0)
  INTO new_count, new_avg
  FROM ratings
  WHERE mechanic_id = target_mechanic_id;

  UPDATE mechanics
  SET ratings_count = new_count,
      avg_rating = new_avg
  WHERE id = target_mechanic_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_ratings_after_insert_update
  AFTER INSERT OR UPDATE OR DELETE ON ratings
  FOR EACH ROW EXECUTE FUNCTION recalculate_mechanic_rating();
