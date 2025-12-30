# Publishing Workflow Implementation Plan

## Context Analysis

After reviewing the existing Prisma schema, I realize we don't need separate DraftBook/DraftChapter tables. Here's why:

### Current Schema Structure

- **Book/Chapter**: For users' personal library books
- **PublishedBook**: For books published to the platform marketplace
- **AuthorProfile**: For author information

### The Problem with Separate Draft Tables

1. **Unnecessary Complexity**: Creates duplicate data structures
2. **Data Migration Issues**: Would need to migrate from draft to published
3. **Inconsistent Patterns**: Breaks existing Book/Chapter relationship patterns

## Recommended Approach

### Use Existing Book/Chapter Tables for Publishing Workflow

**Rationale:**

1. **Reuse Existing Structure**: Book and Chapter tables already have all needed fields
2. **Simple Status Management**: Add publishing-specific status to differentiate
3. **Consistent Data Model**: Maintains existing relationships and patterns
4. **Easy Migration**: When ready to publish, create PublishedBook from Book data

## Implementation Plan

### Phase 1: Schema Updates

- [ ] Add `publishingStatus` field to Book model (DRAFT, READY, PUBLISHED)
- [ ] Add `isForPublishing` boolean field to Book model
- [ ] Update Book model to support publishing workflow
- [ ] Run database migration

### Phase 2: Publishing API Routes

- [ ] Update `/api/books/publish` to create Book (not DraftBook)
- [ ] Update `/api/books/drafts` to filter books with `isForPublishing: true`
- [ ] Create `/api/books/[id]/prepare-publish` to convert Book to PublishedBook
- [ ] Update chapter management APIs to work with Book/Chapter

### Phase 3: UI Updates

- [ ] Update publish page to show publishing books (not library books)
- [ ] Update publish editor to work with Book/Chapter models
- [ ] Add clear separation between library and publishing sections
- [ ] Update navigation to reflect proper separation

### Phase 4: Publishing Flow

- [ ] Create AuthorProfile if doesn't exist
- [ ] Convert Book data to PublishedBook when ready to publish
- [ ] Handle cover upload and metadata
- [ ] Implement publishing approval workflow

## Benefits of This Approach

1. **Simplicity**: Reuses existing, tested data structures
2. **Consistency**: Maintains existing patterns and relationships
3. **Flexibility**: Easy to extend without breaking changes
4. **Performance**: No unnecessary data duplication
5. **Maintainability**: Single source of truth for book/chapter data

## Clear Separation

- **Library (/library)**: Personal books for reading (Book table)
- **Publishing (/publish)**: Books for publishing to platform (Book table with `isForPublishing: true`)
- **Published Books**: Live on platform (PublishedBook table)

This keeps the concerns separate while reusing the robust existing data model.
