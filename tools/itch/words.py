"""What is said upon the itch.io page. The first letters of the seven opening paragraphs are C, U, R, T, S, E, Y."""
SHORT = "A Pride & Prejudice romance. He is proud, she is clever, and everybody is very polite about it."
OPEN = [
 "Come and be introduced to the neighbourhood. There are five unmarried sisters at Longbourn, a single man in possession of a good fortune at Netherfield, and his friend, who will not dance.",
 "Under all that pride there is, naturally, a heart. Miss Elizabeth Bennet has no intention of looking for it. Mr. Darcy has asked her, more than once, not to look.",
 "Read, dance, take tea, answer letters. All twenty-three chapters are told aloud by a full company of voices, with twenty-nine small games between them, and everything can be done with one finger.",
 "The manners are excellent. If anything at table should seem a little out of the ordinary, it is kinder not to remark upon it. Nobody else has.",
 "Some acquaintance with the book is pleasant, but it is not needed. Those who know it well will feel quite at home for several minutes.",
 "Every visitor is given a drawer for keepsakes. It fills as you go, and you may look inside whenever you like.",
 "Your carriage is at the door. Do come in, mind the lawn, and should the lake take any notice of you, be civil.",
]
THINKS = [("In November", "Disagreeable.", "Tolerable."), ("The week after", "Disagreeable, and always looking at one.", "Tolerable. Rather fine eyes."), ("By the winter", "He smiled once. It proves nothing.", "What was she going to say?"), ("In the spring", "The last man in the world.", "She came away from the glass when I asked her.")]
ASKED = [
 ("Is it a love story?", "Yes."),
 ("Does it follow the book?", "Very closely. We have only put back what was left out."),
 ("How long is it?", "There is more than an hour and a half of speech, and the games are extra. It keeps your place, so one may have it in several evenings."),
 ("May I play it on my telephone?", "Yes, held upright. Headphones are recommended. You will hear it either way."),
 ("May I play it with my mother?", "She would be very welcome. Let her have the chair nearest the door."),
]
NERVES = ["This is a comedy and a love story. It is also a horror story, though nobody in it will admit as much.",
 "It contains strange bodies and faces, eyes where there should be none, drowning and deep water, people being followed, a missing sister, some sudden sounds, and a little lightning. There is hardly any blood, and nothing sexual.",
 "One part of the house is a good deal more frightening than the rest. It gives its own warning at the door, and you may say good night."]
SMALL = "After Jane Austen's Pride and Prejudice (1813). The pictures were made with PixelLab and the voices with ElevenLabs, which are generative AI tools. The type is IM Fell, by Igino Marini."
def page():
    o = ["<p>%s</p>" % p for p in OPEN]
    o += ["<hr>", "<h2>What each of them thinks of the other</h2>", "<p><em>Neither has been told.</em></p>"]
    o += ["<p><strong>%s</strong><br>Miss Bennet: <em>%s</em><br>Mr. Darcy: <em>%s</em></p>" % t for t in THINKS]
    o += ["<hr>", "<h2>Questions one might ask</h2>"] + ["<p><strong>%s</strong><br>%s</p>" % t for t in ASKED]
    o += ["<hr>", "<h2>For persons of a nervous disposition</h2>"] + ["<p>%s</p>" % p for p in NERVES] + ["<p><em>%s</em></p>" % SMALL]
    return "\n".join(o)
NEWS = [
 ("On the day it opens", "The house is open to visitors", "cover.gif", ["Things Not Spoken Of is open. There are twenty-three chapters, and the first begins at breakfast.", "Visitors have been kind enough to ask what they should bring. Bring nothing. If you are asked your age by an old lady in black, do not tell her.", "We should be glad to hear what you think of Mr. Darcy. He would rather not know."]),
 ("One week later", "Small corrections", None, ["Thank you to everybody who has written. The following has been looked into.", "• Several people report a lady standing at the end of the ballroom after the company has gone home. We have asked, and nobody was there.", "• The mirror at Netherfield is a little behind the dancers. It has been spoken to.", "• Mrs. Long's figures were correct. It was the room that was wrong.", "• The third portrait on the stairs has been turned to face the wall. It has asked us to say that this was its own idea.", "• Mr. Darcy's reflection is not missing. He knows where it is."]),
 ("Two weeks later, with the second cover", "About the view", "cover-the-house-is-out.png", ["Some visitors have remarked that there is no house in the picture at the top of this page.", "It has gone out. It does this in fine weather, and is generally back by Thursday.", "The party on the bank have been told, and have decided to wait."]),
 ("The next Thursday, with the first cover back", "The house has returned", "cover.gif", ["The house is back. It is a little wet.", "Nobody at Pemberley noticed anything, except the housekeeper, who says that it was a very good walk."]),
]
REPLIES = [
 ("Somebody says it is lovely", "How kind. We shall tell the lake."),
 ("Somebody says there is something wrong with it", "We are sorry to hear it. Everybody else has been very comfortable."),
 ("Somebody says they saw the hill move", "It is an old house, and it settles."),
 ("Somebody found the face in the water", "Please do not wake him. He was up very late."),
 ("Somebody found the word in the first letters of the page", "You have beautiful manners. You will need them in the fifteenth chapter."),
 ("Somebody says that they heard knocking on the title page", "Then it is only civil to knock back."),
 ("Somebody says this is a horror game", "Miss Bingley says that it is nothing of the kind, and she was there."),
]
TAGS = ["romance", "historical", "jane-austen", "pixel-art", "story-rich", "comedy", "minigames", "voice-acting", "surreal", "horror"]
