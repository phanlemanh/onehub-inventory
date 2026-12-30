-- 086_moi_dong_deu_cua_chu_nha.sql · «Mọi dòng của đoạn này đều là lời chủ nhà không?» (hàng ZL-8a, đứng trên hàng ZL-6, eval E12).
-- Đầu chủ không đọc được dòng của phía mua và dòng chưa rõ phía (083). Hỏi bằng quyền của chính họ thì dòng bị giấu trông như không có,
-- nên lời của khách mua vẫn thành gợi ý và vẫn ghi được. Câu hỏi này vì thế phải chạy bằng quyền đọc đủ dòng.
-- Chỉ trả đúng hay sai: không chữ nào, không phía nào, không số đếm. «Sai» cho người giữ căn biết trong đoạn có dòng họ không đọc được,
-- và chỉ vậy. Người khác hỏi, sàn khác hỏi, hay đoạn không có dòng nào: đều «sai», và «sai» thì không gợi ý gì.
-- Dòng tới chưa ai xếp phía mà đứng sát câu trả lời thì có thể là một phần của nó: «chưa chốt đâu nhé» trước giá, «à mà khoan» sau
-- giá. Còn dòng như vậy thì cũng «sai», tới khi có người xếp. Trước câu trả lời: cách tin đầu dưới 24 giờ và không có câu nào của sàn
-- xen giữa, đúng cách burst.ts cắt một câu trả lời (APART_MS). Sau câu trả lời: bất kỳ lúc nào, vì một
-- dòng rõ là của chủ nhà ở đó cũng mở câu trả lời mới và gợi ý cũ mất. Hàm không cân chữ, nên «ok em» chưa xếp cũng giữ lại.
-- Câu của sàn chưa ai xếp phía cũng vậy khi câu trả lời, hay lời đáp lễ sau nó, đáp lại câu ấy: người giữ căn không đọc được câu hỏi,
-- nên «được em» trông như chưa ai đề nghị giá nào. Chủ nhà nhắn «để anh hỏi vợ» trước đó thì câu ấy vẫn chờ lời đáp, và
-- «anh xem giúp em nhé» của sàn ngay sau nó cũng vậy; trong 24 giờ thì không câu nào thay được nó.
-- Quá 24 giờ, chủ nhà đã đáp rồi sàn nhắn câu khác về căn đang bán thì câu mới thay nó.
-- Dòng đã xếp cho khách mua thì chắc chắn không phải lời chủ nhà, nên ở hai đầu, và giữa câu hỏi của sàn (p_asked) với câu trả lời, nó
-- không giữ gì lại: hỏi giá, rồi nói chuyện mua, rồi mới trả lời là chuyện thường của người vừa mua vừa bán. Câu hỏi ấy thì phải của phía bán.
-- Điều vừa nói dựa vào người đã gắn câu trả lời. Khi khách thôi mang loại Mua hoặc Thuê thì máy tự ghi tin mới về phía bán, và «giảm còn 4 tỷ
-- nhé» ngay sau chuyện mua có thể là lời trả giá. Có dòng của khách mua ngay trước (từ câu hỏi của sàn tới nay, hay trong 24 giờ khi không có
-- câu hỏi), mà có dòng nào của câu trả lời không do người gắn, thì «sai». Sàn nhắn một câu mới là gỡ được: câu trả lời sau có câu hỏi mới.
-- «Giữ căn của chủ nhà này» là app.messaging_keeps_a_unit của 082, không viết lại. app.my_owner_contacts không dùng được ở đây: nó dựa
-- vào luật giấu căn đã xoá, mà vai của hàm này vượt luật ấy.
-- «Đã nói» phải khớp SAID ở src/modules/messaging/reply/owner-lines.ts.
-- Bài đo: tests/db/khach-goi-y-dau-chu.db.test.ts.
create function app.reply_all_owners(p_conversation uuid, p_from bigint, p_to bigint, p_asked bigint default null) returns boolean
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_me      uuid := identity.session_user_id();
  v_first   record;
begin
  if v_company is null or v_me is null or app.allowed('readOwnerReply') is distinct from 'own'
     or not exists (select from public.conversations c
                     where c.id = p_conversation and c.company_id = v_company
                       and app.messaging_keeps_a_unit(v_company, v_me, c.contact_id)) then
    return false;
  end if;
  if not coalesce((select bool_and(e.transaction_side is not distinct from 'list'
                                   or (e.transaction_side is not distinct from 'buyer' and e.seq < p_from and e.seq is distinct from p_asked))
                     from public.conversation_entries e
                    where e.conversation_id = p_conversation and e.company_id = v_company
                      and e.seq between least(p_from, p_asked) and p_to
                      and e.kind in ('in', 'out') and e.delivery is distinct from 'not-sent'), false) then
    return false;
  end if;
  select e.seq, e.wrote_at - interval '24 hours' as apart into v_first
    from public.conversation_entries e
   where e.conversation_id = p_conversation and e.company_id = v_company and e.kind = 'in' and e.seq between p_from and p_to
   order by e.seq limit 1;
  return not exists (
    select from public.conversation_entries e
     where e.conversation_id = p_conversation and e.company_id = v_company and e.kind = 'in'
       and e.transaction_side is distinct from 'list' and e.transaction_side is distinct from 'buyer'
       and (e.seq > p_to
            or (e.seq < v_first.seq and e.wrote_at > v_first.apart
                and not exists (select from public.conversation_entries b
                                 where b.conversation_id = p_conversation and b.company_id = v_company and b.kind = 'out'
                                   and b.delivery is distinct from 'not-sent' and b.seq > e.seq and b.seq < v_first.seq))))
     -- Câu của sàn chưa xếp phía mà câu trả lời, hay lời đáp lễ sau nó, đáp lại: «được em» là được việc gì thì không ai biết.
     and not exists (
    select from public.conversation_entries e
     where e.conversation_id = p_conversation and e.company_id = v_company and e.kind = 'out'
       and e.delivery is distinct from 'not-sent'
       and e.transaction_side is distinct from 'list' and e.transaction_side is distinct from 'buyer'
       and ((e.seq < v_first.seq and (e.wrote_at > v_first.apart or not exists (select from public.conversation_entries b
                                                  where b.conversation_id = p_conversation and b.company_id = v_company and b.kind = 'out'
                                                    and b.delivery is distinct from 'not-sent'
                                                    and b.transaction_side = 'list' and b.seq < v_first.seq
                                                    and exists (select from public.conversation_entries a
                                                                 where a.conversation_id = p_conversation and a.company_id = v_company
                                                                   and a.kind = 'in' and a.transaction_side = 'list'
                                                                   and a.seq > e.seq and a.seq < b.seq))))
            or (e.seq > p_to and exists (select from public.conversation_entries b
                                          where b.conversation_id = p_conversation and b.company_id = v_company and b.kind = 'in'
                                            and b.transaction_side = 'list' and b.seq > e.seq))))
     -- Chuyện mua ngay trước, và câu trả lời do máy tự ghi về phía bán.
     and not (exists (select from public.conversation_entries e
                       where e.conversation_id = p_conversation and e.company_id = v_company and e.kind in ('in', 'out')
                         and e.delivery is distinct from 'not-sent' and e.transaction_side = 'buyer' and e.seq < v_first.seq
                         and (e.seq > p_asked or (p_asked is null and e.wrote_at > v_first.apart)))
              and exists (select from public.conversation_entries e
                           where e.conversation_id = p_conversation and e.company_id = v_company and e.kind = 'in'
                             and e.seq between p_from and p_to and e.side_set_by is null));
end $f$;

grant create on schema app to quy_hang_identity;
alter function app.reply_all_owners(uuid, bigint, bigint, bigint) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.reply_all_owners(uuid, bigint, bigint, bigint) from public;
do $$
declare
  r text;
begin
  -- Ba vai của Supabase không chạm được gì mới ở đây.
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.reply_all_owners(uuid, bigint, bigint, bigint) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.reply_all_owners(uuid, bigint, bigint, bigint) to quy_hang_app;

-- Những dòng máy đã đọc cho gợi ý này, theo chỗ của chúng trong cuộc: câu hỏi nếu có, rồi từng dòng của câu trả lời. Một dòng được xếp
-- lại về phía chủ nhà thì đoạn đầu cuối vẫn y nguyên mà câu trả lời đã dài thêm: chỉ danh sách này cho biết gợi ý đọc từ nửa câu. Dòng
-- có từ trước tệp này để trống: coi như chưa đọc đủ, và được đọc lại.
alter table owner_reply_suggestions add column read_lines bigint[];

-- Lần đọc lại ghi lại chỗ bắt đầu và danh sách ấy.
grant update (from_seq, read_lines) on owner_reply_suggestions to quy_hang_app;
