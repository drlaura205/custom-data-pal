CREATE OR REPLACE FUNCTION public.admin_set_tier(_user_id uuid, _tier text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  if _tier = 'Intern' then
    delete from public.user_machines where user_id = _user_id;
  end if;
  update public.profiles set tier = _tier where id = _user_id;
end;
$function$;