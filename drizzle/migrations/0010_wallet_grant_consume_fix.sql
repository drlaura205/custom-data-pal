CREATE OR REPLACE FUNCTION public.consume_wallet_grant(_uid uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n int;
BEGIN
  DELETE FROM public.wallet_change_grants WHERE user_id=_uid AND _uid = auth.uid();
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n > 0;
END $$;
GRANT EXECUTE ON FUNCTION public.consume_wallet_grant(uuid) TO authenticated;