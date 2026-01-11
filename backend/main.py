from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from langgraph.graph import StateGraph, END
from pydantic import BaseModel
import google.generativeai as genai
from typing import List, Optional


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

genai.configure(api_key="API-key")

# for m in genai.list_models():
#     print(m.name, " | ", m.supported_generation_methods)

gpt = genai.GenerativeModel("gemini-2.5-flash")

class State(BaseModel):
    preferences: dict
    destination : Optional[List[str]] = None
    itinerary : Optional[str] = None
    summary : Optional[str] = None


def collection_preferences(state:State):
    return {"preferences":state.preferences}

def find_destination(state:State):
    preferences = state.preferences

    prompt = f"""
    Based on these preferences, suggest 3 great travel destinations:

    Preferences: {preferences}

    Return only a list of destination names.
    """

    response = gpt.generate_content(prompt)
    destinations = [d.strip("-• ").strip() for d in response.text.split("\n") if d.strip()]

    return {"destination": destinations}

def generate_itinerary(state:State):
    preferences = state.preferences
    destinations = state.destination
    prompt = f"""
    Based on these preferences and destinations, generate a travel itinerary:

    Preferences: {preferences}
    Destinations: {destinations}

    Return only a list of itineraries.
    """

    response = gpt.generate_content(prompt).text

    return {"itinerary": response}

def summarize_plan(state:State):
    itinerary = state.itinerary
    destination = state.destination

    prompt = f"""
    Create a final nice summary for a travel plan:

    Destinations: {destination}
    Itinerary: {itinerary}

    Make it friendly and formatted.
    """

    response = gpt.generate_content(prompt).text

    return {"summary": response}

graph = StateGraph(State)

graph.add_node("collection_preferences", collection_preferences)
graph.add_node("find_destination", find_destination)
graph.add_node("generate_itinerary", generate_itinerary)
graph.add_node("summarize_plan", summarize_plan)

graph.add_edge("collection_preferences", "find_destination")
graph.add_edge("find_destination", "generate_itinerary")
graph.add_edge("generate_itinerary", "summarize_plan")
graph.add_edge("summarize_plan", END)

graph.set_entry_point("collection_preferences")

app_graph = graph.compile()


@app.post("/plan")
def create_plan(preferences: dict):
    result = app_graph.invoke({
        "preferences": preferences
    })
    return result