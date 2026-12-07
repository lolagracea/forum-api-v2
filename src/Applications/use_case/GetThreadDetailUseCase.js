class GetThreadDetailUseCase {
  constructor({ forumRepository }) {
    this._forumRepository = forumRepository;
  }

  async execute(threadId) {
    const thread = await this._forumRepository.getThreadDetails(threadId);

    return {
      id: thread.id,
      title: thread.title,
      body: thread.body,
      date: thread.date,
      username: thread.username,
      comments: thread.comments.map(({
        id, username, date, content, isDeleted, likeCount, replies,
      }) => ({
        id,
        username,
        date,
        content: isDeleted ? '**komentar telah dihapus**' : content,
        likeCount,
        replies: replies.map(({
          id: replyId, content: replyContent, date: replyDate, username: replyUsername, isDeleted: replyDeleted,
        }) => ({
          id: replyId,
          content: replyDeleted ? '**balasan telah dihapus**' : replyContent,
          date: replyDate,
          username: replyUsername,
        })),
      })),
    };
  }
}

export default GetThreadDetailUseCase;
