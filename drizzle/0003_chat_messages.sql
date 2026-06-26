ALTER TABLE "form_creation_session" ADD COLUMN IF NOT EXISTS "chat_messages" jsonb DEFAULT '[]'::jsonb NOT NULL;
