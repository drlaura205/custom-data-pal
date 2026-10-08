
create policy "Users upload own deposit proofs" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'deposit-proofs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users read own deposit proofs" on storage.objects
  for select to authenticated
  using (bucket_id = 'deposit-proofs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Admins read all deposit proofs" on storage.objects
  for select to authenticated
  using (bucket_id = 'deposit-proofs' and public.has_role(auth.uid(), 'admin'));
