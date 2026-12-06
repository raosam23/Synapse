from langchain_xai import ChatXAI

from app.core.config import settings


def chat_client(*, temperature: float = 0.2) -> ChatXAI:
    """Build a ChatXAI (Grok) client from app settings.

    Args:
        temperature: The temperature of the model.

    Returns:
        A ChatXAI client pointed at xAI.
    """
    return ChatXAI(
        model=settings.LLM_MODEL,
        api_key=settings.XAI_API_KEY,
        base_url=settings.LLM_BASE_URL,
        temperature=temperature,
    )
