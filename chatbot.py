from langgraph.graph import StateGraph,MessagesState,START,END
from langgraph.checkpoint.memory import InMemorySaver
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.messages import HumanMessage,AIMessage
from langchain_core.output_parsers import StrOutputParser

load_dotenv('config.env')

prompt=PromptTemplate.from_template("you are a helpful assistant that takes user question and" \
"generate answer for the question given by user in professional manner" \
"the question of the user is {question}")


model=ChatGroq(model='openai/gpt-oss-120B')


chain=prompt | model | StrOutputParser()



class Chat(MessagesState):
    pass


def chat_node(state:Chat):

    
    

    ai_message=chain.invoke({'question':state['messages']})
   

    return {'messages':[AIMessage(content=ai_message)]}



checkpointer=InMemorySaver()
graph=StateGraph(Chat)


graph.add_node("chatnode",chat_node)
graph.add_edge(START,"chatnode")
graph.add_edge("chatnode",END)

workflow=graph.compile(checkpointer=checkpointer)

config1={'configurable':{'thread_id':'123'}}





# while True:
#     user_input=input("enter input: ")
#     if user_input in ['exit','bye']:
#         print('byee')
#         break



#     print(user_input)
#     print()

    
#     result=workflow.invoke({'messages':[HumanMessage(content=user_input)]},config=config1)

#     ai_message=result['messages'][-1].content
#     print(ai_message)




    

    

