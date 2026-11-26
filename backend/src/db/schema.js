const { index } = require('drizzle-orm/gel-core');
const { integer, boolean } = require('drizzle-orm/gel-core');
const { pgEnum } = require('drizzle-orm/pg-core');
const { pgTable, serial, text, timestamp } = require('drizzle-orm/pg-core');

const userRole = pgEnum('user_role', ['customer', 'baker', 'admin'])
const users = pgTable('users', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    password: text('password').notNull(),
    role: userRole('role').notNull().default('baker'), // Default to 'baker' since customers don't need accounts in v1
    createdAt: timestamp('created_at').defaultNow().notNull(),
});


const bakers = pgTable('bakers', {
    id: serial('id').primaryKey(),
    userId: integer('userId').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull().unique(),
    displayName: text('display_name').notNull(),
    bio: text('bio'),
    city: text('city'),
    whatsappNumber: text('whatsapp_number').notNull(),
    pickupNotes: text('pickup_notes'),
    deliveryNotes: text('delivery_notes'),
    logoUrl: text('logo_url'),
    coverUrl: text('cover_url'),
    isPublished: boolean('is_published').notNull().default(false),
    isFeatured: boolean('is_featured').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),


}, (t) => [index('bakers_published_idx').on(t.isPublished)])

module.exports = { users, userRole, bakers };
